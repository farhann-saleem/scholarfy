
-- Roles enum + table
CREATE TYPE public.app_role AS ENUM ('admin', 'user');

CREATE TABLE public.user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  role app_role NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (user_id, role)
);
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role app_role)
RETURNS BOOLEAN
LANGUAGE SQL STABLE SECURITY DEFINER SET search_path = public
AS $$
  SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role)
$$;

CREATE POLICY "Admins can view roles" ON public.user_roles FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can manage roles" ON public.user_roles FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- Profiles
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  display_name TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users view own profile" ON public.profiles FOR SELECT TO authenticated USING (auth.uid() = id);
CREATE POLICY "Users update own profile" ON public.profiles FOR UPDATE TO authenticated USING (auth.uid() = id);
CREATE POLICY "Users insert own profile" ON public.profiles FOR INSERT TO authenticated WITH CHECK (auth.uid() = id);

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, display_name)
  VALUES (NEW.id, COALESCE(NEW.raw_user_meta_data->>'display_name', split_part(NEW.email, '@', 1)));
  RETURN NEW;
END;
$$;
CREATE TRIGGER on_auth_user_created AFTER INSERT ON auth.users FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Updated_at helper
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN NEW.updated_at = now(); RETURN NEW; END;
$$;

-- Team
CREATE TABLE public.team (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  role TEXT NOT NULL,
  intro TEXT NOT NULL,
  image_url TEXT,
  sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.team ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public can view team" ON public.team FOR SELECT USING (true);
CREATE POLICY "Admins manage team" ON public.team FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE TRIGGER team_updated BEFORE UPDATE ON public.team FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- Therapists
CREATE TABLE public.therapists (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  bio TEXT NOT NULL,
  image_url TEXT,
  sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.therapists ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public view therapists" ON public.therapists FOR SELECT USING (true);
CREATE POLICY "Admins manage therapists" ON public.therapists FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE TRIGGER therapists_updated BEFORE UPDATE ON public.therapists FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- Messages
CREATE TABLE public.messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  message TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can submit message" ON public.messages FOR INSERT WITH CHECK (true);
CREATE POLICY "Admins view messages" ON public.messages FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins delete messages" ON public.messages FOR DELETE TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

-- Notifications
CREATE TABLE public.notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  date TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public view notifications" ON public.notifications FOR SELECT USING (true);
CREATE POLICY "Admins manage notifications" ON public.notifications FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE TRIGGER notifications_updated BEFORE UPDATE ON public.notifications FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- Newsletter (single row)
CREATE TABLE public.newsletter (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  image_path TEXT,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.newsletter ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public view newsletter" ON public.newsletter FOR SELECT USING (true);
CREATE POLICY "Admins manage newsletter" ON public.newsletter FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
INSERT INTO public.newsletter (image_path) VALUES (NULL);

-- Storage bucket
INSERT INTO storage.buckets (id, name, public) VALUES ('public-assets', 'public-assets', true);
CREATE POLICY "Public read public-assets" ON storage.objects FOR SELECT USING (bucket_id = 'public-assets');
CREATE POLICY "Admins upload public-assets" ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'public-assets' AND public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins update public-assets" ON storage.objects FOR UPDATE TO authenticated
  USING (bucket_id = 'public-assets' AND public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins delete public-assets" ON storage.objects FOR DELETE TO authenticated
  USING (bucket_id = 'public-assets' AND public.has_role(auth.uid(), 'admin'));

-- Seed team (12)
INSERT INTO public.team (name, role, intro, sort_order) VALUES
('Dr. Ayesha Khan', 'Founder & CEO', 'Leads Scholarfy''s mission to make world-class education accessible.', 1),
('Bilal Ahmed', 'Head of Tutoring', 'Designs personalised learning paths across STEM and humanities.', 2),
('Sara Malik', 'Research Lead', 'Guides students through publishable academic research.', 3),
('Hassan Raza', 'Scholarships Director', 'Connects students with global funding opportunities.', 4),
('Dr. Nimra Sheikh', 'Lead Therapist', 'Clinical psychologist with 12+ years in adolescent care.', 5),
('Omar Farooq', 'Workshops Manager', 'Curates immersive trainings and corporate workshops.', 6),
('Zainab Iqbal', 'Skill Coach', 'Helps learners build communication and leadership skills.', 7),
('Ahmed Saleem', 'Tech Lead', 'Builds the platform powering Scholarfy''s services.', 8),
('Fatima Noor', 'Content Strategist', 'Crafts study materials that students actually enjoy.', 9),
('Usman Tariq', 'Partnerships', 'Builds bridges with universities and NGOs worldwide.', 10),
('Hira Javed', 'Student Success', 'Mentors learners from enrolment to graduation.', 11),
('Daniyal Hussain', 'Operations', 'Keeps everything running smoothly behind the scenes.', 12);

-- Seed therapists (3)
INSERT INTO public.therapists (name, bio, sort_order) VALUES
('Dr. Nimra Sheikh', 'Dr. Nimra Sheikh is a clinical psychologist with over twelve years of experience supporting adolescents and young adults. Her practice blends cognitive-behavioural therapy with mindfulness-based approaches, helping students manage exam anxiety, perfectionism, and the pressures of academic life. She holds a doctorate in Clinical Psychology and has trained at leading institutions across the United Kingdom and Pakistan. Throughout her career, Nimra has worked with hundreds of families navigating learning differences, attention concerns, and emotional regulation challenges. She believes that meaningful change happens when therapy is collaborative, evidence-based, and culturally attuned. At Scholarfy, she leads the therapy programme, mentors junior clinicians, and develops resilience curricula used in schools across the region. Her sessions are warm, structured, and grounded in the latest research, giving students practical tools they can apply to studies, friendships, and family life. Outside of clinical work, Nimra writes about mental health for parenting publications, runs free community workshops, and trains teachers to spot early signs of distress. She is passionate about removing the stigma around therapy in academic settings and showing young people that asking for help is a strength, not a weakness. Whether a student is preparing for a major exam, recovering from burnout, or simply looking to understand themselves better, Nimra creates a safe and confidential space where growth can happen at a sustainable pace.', 1),
('Dr. Imran Qureshi', 'Dr. Imran Qureshi is a counselling psychologist specialising in academic performance, career uncertainty, and identity work for university-aged clients. With more than a decade of experience in higher-education counselling centres, he has supported students through transitions abroad, postgraduate applications, and the demanding pace of professional programmes. Imran integrates acceptance and commitment therapy with strengths-based coaching, helping clients clarify what matters to them and take consistent action even when motivation is low. He completed his doctoral training in the United States and has published peer-reviewed work on student wellbeing in collectivist cultures. At Scholarfy, Imran runs one-to-one therapy, group programmes for thesis students, and supervision for the wider clinical team. Clients describe his style as calm, curious, and refreshingly direct — he asks the questions that other people avoid, and he does so without judgement. Beyond the therapy room, Imran consults with universities on student mental-health policy and trains faculty on trauma-informed teaching practices. He is a strong advocate for early intervention, believing that small, regular check-ins with a therapist can prevent much larger crises later on. His goal is always to help students leave each session with one concrete insight or skill they can use in the days that follow.', 2),
('Hina Aslam, M.S.', 'Hina Aslam is a child and adolescent therapist with a master''s degree in Marriage and Family Therapy and specialised training in play therapy and family systems work. For over eight years she has supported children navigating school refusal, social anxiety, family conflict, and the emotional aftermath of bullying. Her approach is gentle, creative, and developmentally informed — she meets younger clients through art, storytelling, and structured games, while engaging older teenagers in collaborative goal-setting and skills work. Hina is fluent in Urdu and English and works closely with parents to ensure that progress made in sessions is reinforced at home. At Scholarfy, she leads the children''s therapy stream, designs parent workshops, and partners with schools on early-intervention programmes. She is committed to making therapy feel less intimidating for families who may be encountering mental-health support for the first time. Hina also volunteers with non-profits supporting children affected by displacement and natural disasters, and she regularly speaks at parenting forums about emotional literacy. She believes every child deserves to be heard, and that families heal fastest when they feel respected, informed, and genuinely included in the therapeutic process.', 3);

-- Seed notifications
INSERT INTO public.notifications (title, message) VALUES
('Welcome to Scholarfy', 'Explore our tutoring, scholarships, and therapy programmes designed for ambitious learners.'),
('New Scholarship Cycle Open', 'Applications for the 2026 international scholarship cycle are now open. Deadline: 30 June.'),
('Free Workshop This Saturday', 'Join our free online workshop on academic writing essentials. Limited seats available.');
