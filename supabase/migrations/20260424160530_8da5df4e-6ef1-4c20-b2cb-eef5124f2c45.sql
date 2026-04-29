
DROP POLICY "Anyone can submit message" ON public.messages;
CREATE POLICY "Anyone can submit message" ON public.messages FOR INSERT
  WITH CHECK (
    char_length(name) BETWEEN 1 AND 120
    AND char_length(email) BETWEEN 3 AND 200
    AND email LIKE '%_@_%.__%'
    AND char_length(message) BETWEEN 1 AND 5000
  );
