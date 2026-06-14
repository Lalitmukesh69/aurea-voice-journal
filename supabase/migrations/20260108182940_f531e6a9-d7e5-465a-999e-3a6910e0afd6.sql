-- Add explicit user validation to get_or_create_current_chapter function
-- This ensures the function can only be called with the authenticated user's ID

CREATE OR REPLACE FUNCTION public.get_or_create_current_chapter(p_user_id uuid)
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_chapter_id UUID;
  v_entry_count INTEGER;
  v_chapter_number INTEGER;
BEGIN
  -- SECURITY: Validate that the provided user_id matches the authenticated user
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Authentication required';
  END IF;
  
  IF p_user_id != auth.uid() THEN
    RAISE EXCEPTION 'Access denied: cannot create chapters for other users';
  END IF;

  -- Get the current open chapter
  SELECT id, entry_count INTO v_chapter_id, v_entry_count
  FROM public.chapters
  WHERE user_id = p_user_id AND is_complete = false
  ORDER BY created_at DESC
  LIMIT 1;
  
  -- If no open chapter exists or current chapter has 10 entries, create a new one
  IF v_chapter_id IS NULL OR v_entry_count >= 10 THEN
    -- Mark previous chapter as complete if it exists
    IF v_chapter_id IS NOT NULL THEN
      UPDATE public.chapters SET is_complete = true, end_date = now() WHERE id = v_chapter_id;
    END IF;
    
    -- Get next chapter number
    SELECT COALESCE(MAX(chapter_number), 0) + 1 INTO v_chapter_number
    FROM public.chapters
    WHERE user_id = p_user_id;
    
    -- Create new chapter
    INSERT INTO public.chapters (user_id, chapter_name, chapter_number)
    VALUES (p_user_id, 'Chapter ' || v_chapter_number, v_chapter_number)
    RETURNING id INTO v_chapter_id;
  END IF;
  
  RETURN v_chapter_id;
END;
$function$;