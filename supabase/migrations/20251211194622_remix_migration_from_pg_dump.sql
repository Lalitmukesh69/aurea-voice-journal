CREATE EXTENSION IF NOT EXISTS "pg_graphql" WITH SCHEMA "graphql";
CREATE EXTENSION IF NOT EXISTS "pg_stat_statements" WITH SCHEMA "extensions";
CREATE EXTENSION IF NOT EXISTS "pgcrypto" WITH SCHEMA "extensions";
CREATE EXTENSION IF NOT EXISTS "plpgsql" WITH SCHEMA "pg_catalog";
CREATE EXTENSION IF NOT EXISTS "supabase_vault" WITH SCHEMA "vault";
CREATE EXTENSION IF NOT EXISTS "uuid-ossp" WITH SCHEMA "extensions";
--
-- PostgreSQL database dump
--


-- Dumped from database version 17.6
-- Dumped by pg_dump version 18.1

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET transaction_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

--
-- Name: public; Type: SCHEMA; Schema: -; Owner: -
--



--
-- Name: get_or_create_current_chapter(uuid); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.get_or_create_current_chapter(p_user_id uuid) RETURNS uuid
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'public'
    AS $$
DECLARE
  v_chapter_id UUID;
  v_entry_count INTEGER;
  v_chapter_number INTEGER;
BEGIN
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
$$;


--
-- Name: handle_new_user(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.handle_new_user() RETURNS trigger
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'public'
    AS $$
BEGIN
  INSERT INTO public.profiles (user_id, email, full_name, avatar_url)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data ->> 'full_name', NEW.raw_user_meta_data ->> 'name'),
    NEW.raw_user_meta_data ->> 'avatar_url'
  );
  RETURN NEW;
END;
$$;


--
-- Name: increment_chapter_entry_count(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.increment_chapter_entry_count() RETURNS trigger
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'public'
    AS $$
BEGIN
  IF NEW.chapter_id IS NOT NULL THEN
    UPDATE public.chapters 
    SET entry_count = entry_count + 1 
    WHERE id = NEW.chapter_id;
  END IF;
  RETURN NEW;
END;
$$;


--
-- Name: update_updated_at_column(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.update_updated_at_column() RETURNS trigger
    LANGUAGE plpgsql
    SET search_path TO 'public'
    AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;


SET default_table_access_method = heap;

--
-- Name: chapters; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.chapters (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    user_id uuid NOT NULL,
    chapter_name text NOT NULL,
    chapter_number integer NOT NULL,
    start_date timestamp with time zone DEFAULT now() NOT NULL,
    end_date timestamp with time zone,
    summary text,
    entry_count integer DEFAULT 0,
    is_complete boolean DEFAULT false,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: entries; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.entries (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    user_id uuid NOT NULL,
    raw_content text NOT NULL,
    rewritten_content text,
    title text,
    mood_score integer,
    mood_label text,
    mood_emoji text,
    tags text[] DEFAULT '{}'::text[],
    chapter_id uuid,
    auri_insight text,
    favorite boolean DEFAULT false,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT entries_mood_score_check CHECK (((mood_score >= 1) AND (mood_score <= 10)))
);


--
-- Name: profiles; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.profiles (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    user_id uuid NOT NULL,
    email text,
    full_name text,
    avatar_url text,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: chapters chapters_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.chapters
    ADD CONSTRAINT chapters_pkey PRIMARY KEY (id);


--
-- Name: entries entries_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.entries
    ADD CONSTRAINT entries_pkey PRIMARY KEY (id);


--
-- Name: profiles profiles_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.profiles
    ADD CONSTRAINT profiles_pkey PRIMARY KEY (id);


--
-- Name: profiles profiles_user_id_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.profiles
    ADD CONSTRAINT profiles_user_id_key UNIQUE (user_id);


--
-- Name: entries increment_chapter_count_on_entry; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER increment_chapter_count_on_entry AFTER INSERT ON public.entries FOR EACH ROW EXECUTE FUNCTION public.increment_chapter_entry_count();


--
-- Name: chapters update_chapters_updated_at; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER update_chapters_updated_at BEFORE UPDATE ON public.chapters FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();


--
-- Name: entries update_entries_updated_at; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER update_entries_updated_at BEFORE UPDATE ON public.entries FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();


--
-- Name: profiles update_profiles_updated_at; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER update_profiles_updated_at BEFORE UPDATE ON public.profiles FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();


--
-- Name: chapters chapters_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.chapters
    ADD CONSTRAINT chapters_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;


--
-- Name: entries entries_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.entries
    ADD CONSTRAINT entries_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;


--
-- Name: entries fk_entries_chapter; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.entries
    ADD CONSTRAINT fk_entries_chapter FOREIGN KEY (chapter_id) REFERENCES public.chapters(id) ON DELETE SET NULL;


--
-- Name: profiles profiles_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.profiles
    ADD CONSTRAINT profiles_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;


--
-- Name: chapters Users can create their own chapters; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Users can create their own chapters" ON public.chapters FOR INSERT WITH CHECK ((auth.uid() = user_id));


--
-- Name: entries Users can create their own entries; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Users can create their own entries" ON public.entries FOR INSERT WITH CHECK ((auth.uid() = user_id));


--
-- Name: chapters Users can delete their own chapters; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Users can delete their own chapters" ON public.chapters FOR DELETE USING ((auth.uid() = user_id));


--
-- Name: entries Users can delete their own entries; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Users can delete their own entries" ON public.entries FOR DELETE USING ((auth.uid() = user_id));


--
-- Name: profiles Users can insert their own profile; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Users can insert their own profile" ON public.profiles FOR INSERT WITH CHECK ((auth.uid() = user_id));


--
-- Name: chapters Users can update their own chapters; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Users can update their own chapters" ON public.chapters FOR UPDATE USING ((auth.uid() = user_id));


--
-- Name: entries Users can update their own entries; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Users can update their own entries" ON public.entries FOR UPDATE USING ((auth.uid() = user_id));


--
-- Name: profiles Users can update their own profile; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Users can update their own profile" ON public.profiles FOR UPDATE USING ((auth.uid() = user_id));


--
-- Name: chapters Users can view their own chapters; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Users can view their own chapters" ON public.chapters FOR SELECT USING ((auth.uid() = user_id));


--
-- Name: entries Users can view their own entries; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Users can view their own entries" ON public.entries FOR SELECT USING ((auth.uid() = user_id));


--
-- Name: profiles Users can view their own profile; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Users can view their own profile" ON public.profiles FOR SELECT USING ((auth.uid() = user_id));


--
-- Name: chapters; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.chapters ENABLE ROW LEVEL SECURITY;

--
-- Name: entries; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.entries ENABLE ROW LEVEL SECURITY;

--
-- Name: profiles; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

--
-- PostgreSQL database dump complete
--


