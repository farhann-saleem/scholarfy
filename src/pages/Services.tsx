import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { SEO } from "@/components/SEO";
import { BookOpen, Brain, GraduationCap, HeartPulse, Sparkles, Users } from "lucide-react";

const services = [
  {
    icon: BookOpen,
    title: "Tutoring",
    body: `Our tutoring programme is built around one principle: a great tutor changes everything. We pair students with subject specialists who genuinely love teaching, and we design each plan around the learner's current level, target outcome, and pace of work. Sessions happen one-to-one or in small groups, online or in person, and they're structured around clear weekly goals so progress is visible from the very first month. We cover STEM subjects from primary through undergraduate level, the full humanities range, and standardised tests including SAT, IELTS, GRE and GMAT. Beyond content, we coach study habits, time management, and exam strategy — because knowing the material is only half of doing well. Parents receive monthly progress reports, and we adjust the plan whenever something isn't landing. The goal is not just better grades; it's students who walk into exams calm, confident and properly prepared.`,
  },
  {
    icon: Brain,
    title: "Research Solutions",
    body: `Research is where careers are made and where many students get stuck. Our research programme guides students through every stage of producing publishable academic work — from finding a question that's both novel and tractable, through literature review, methodology, data collection and analysis, to writing, editing and journal submission. Each student is matched with a mentor who has published in a related field and who understands both the craft and the politics of academic publishing. We work across disciplines including the social sciences, biomedical research, computer science, education and the humanities. Whether you're a final-year undergraduate writing your first thesis, a master's student preparing a dissertation, or an early-career researcher targeting a specific journal, we'll help you produce work you're genuinely proud of and confident defending.`,
  },
  {
    icon: GraduationCap,
    title: "Scholarships",
    body: `Scholarships change lives, and the application process is more learnable than most people realise. Our scholarships team tracks hundreds of funding opportunities across the world — from fully-funded undergraduate awards in the UK and Europe to research grants, leadership fellowships and need-based programmes for postgraduate study. We start with a personal audit: what are your strengths, your finances, your geographic preferences, and your timeline? From there we build a shortlist of realistic targets, then work intensively on every component of each application: personal statements, letters of recommendation, financial documentation, and interview preparation. Our students have secured awards from Chevening, Erasmus Mundus, Fulbright, DAAD, the Aga Khan Foundation, and dozens of university-specific scholarships. We are honest about the work involved — strong applications take months — and we stay with you through every revision, every deadline and every interview until offers arrive.`,
  },
  {
    icon: HeartPulse,
    title: "Therapies",
    body: `Mental health and academic performance are deeply connected, and Scholarfy treats both with equal seriousness. Our therapy practice is led by licensed clinical and counselling psychologists with specialist training in adolescent and young-adult care. We offer cognitive-behavioural therapy, acceptance and commitment therapy, mindfulness-based approaches, and play and family therapy for younger clients. Common areas of focus include exam anxiety, perfectionism, burnout, social difficulties, attention concerns, identity questions, and the emotional demands of major academic transitions. Sessions are confidential and conducted online or in person. Parents are involved when helpful and developmentally appropriate, and we work closely with schools and tutors when a coordinated approach makes sense. Our aim is always to give clients practical tools they can use straight away, alongside the deeper insight that comes with genuine therapeutic work.`,
  },
  {
    icon: Sparkles,
    title: "Trainings & Workshops",
    body: `Our trainings and workshops bring Scholarfy's methodology into schools, universities and workplaces. We design and deliver immersive cohort-based programmes covering academic writing, research methods, public speaking, study skills, exam preparation, leadership development, design thinking, and educator professional development. Programmes range from focused half-day workshops to multi-week certificate courses, and they can be delivered on-site or online. Every training is built around clear outcomes, hands-on exercises, and measurable change — not lectures and theory alone. We have run programmes for high schools, universities, NGOs and corporate teams, and we tailor every engagement to the specific context, language and culture of the audience. Schools that work with us regularly see improvements in student engagement, exam performance and teacher retention. If you're considering a programme for your institution, we'll start with a free scoping conversation to make sure we're the right fit.`,
  },
  {
    icon: Users,
    title: "Personal Skill Enhancement",
    body: `Grades and qualifications open doors; personal skills decide what happens next. Our skill enhancement programme is designed for students and young professionals who want to invest seriously in the abilities that matter once formal education ends. We work on communication — written, verbal and presentational — through structured exercises, real-world assignments and individualised feedback. We coach leadership through small-group projects, reflective practice, and one-to-one mentoring with experienced practitioners. We build self-management skills like goal-setting, prioritisation, deep work, and emotional regulation, all grounded in the latest research on habit formation and behavioural change. We also develop creative and critical thinking, helping learners approach unfamiliar problems with curiosity and structure rather than panic. Programmes can be standalone or layered alongside our tutoring and therapy offerings, and they are always personalised. The point is not to produce people who look impressive on paper, but people who are genuinely capable, self-aware, and ready for the lives they want to build.`,
  },
];

const Services = () => (
  <>
    <SEO title="Services — Tutoring, Research, Scholarships & Therapy | Scholarfy" description="Explore Scholarfy's six core programmes: tutoring, research, scholarships, therapy, trainings and personal skill enhancement." canonical="/services" />

    <section className="bg-hero text-primary-foreground grain relative">
      <div className="container-x py-24 md:py-32 max-w-4xl">
        <span className="text-sm tracking-widest uppercase text-secondary font-semibold">Our services</span>
        <h1 className="font-display text-5xl md:text-7xl mt-4 text-primary-foreground text-balance">
          Six programmes designed to grow with you.
        </h1>
        <p className="mt-6 text-lg text-primary-foreground/75 max-w-2xl">
          Each programme is built around clear outcomes, expert mentors, and a process that respects your time and intelligence.
        </p>
      </div>
    </section>

    <section className="container-x py-20 md:py-28 max-w-4xl">
      <Accordion type="single" collapsible defaultValue="0" className="space-y-4">
        {services.map((s, i) => (
          <AccordionItem
            key={s.title}
            value={String(i)}
            className="bg-card border border-border rounded-2xl px-6 shadow-soft hover:shadow-elevated transition-smooth data-[state=open]:border-primary"
          >
            <AccordionTrigger className="hover:no-underline py-6 text-left">
              <div className="flex items-center gap-4 flex-1">
                <span className="grid place-items-center size-12 rounded-xl bg-primary text-secondary shrink-0">
                  <s.icon className="size-6" />
                </span>
                <span className="font-display text-2xl md:text-3xl text-primary">{s.title}</span>
              </div>
            </AccordionTrigger>
            <AccordionContent className="text-muted-foreground leading-relaxed text-base pl-16 pb-6">
              {s.body}
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </section>
  </>
);

export default Services;
