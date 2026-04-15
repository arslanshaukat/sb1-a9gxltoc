/*
  # Create links management system for GT International Inc
  
  1. New Tables
    - `links`
      - `id` (uuid, primary key) - unique identifier for each link
      - `title` (text) - display name for the link
      - `url` (text) - the destination URL
      - `description` (text, optional) - brief description of the link
      - `icon` (text, optional) - emoji or icon identifier
      - `display_order` (integer) - order in which links appear
      - `is_active` (boolean) - whether the link is visible
      - `user_id` (uuid) - owner of the link
      - `created_at` (timestamptz) - when the link was created
      - `updated_at` (timestamptz) - when the link was last modified
  
  2. Security
    - Enable RLS on `links` table
    - Add policy for anyone to view active links
    - Add policy for authenticated users to manage their own links
*/

CREATE TABLE IF NOT EXISTS links (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  url text NOT NULL,
  description text DEFAULT '',
  icon text DEFAULT '🔗',
  display_order integer DEFAULT 0,
  is_active boolean DEFAULT true,
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE links ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view active links"
  ON links FOR SELECT
  USING (is_active = true);

CREATE POLICY "Authenticated users can insert own links"
  ON links FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own links"
  ON links FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own links"
  ON links FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

CREATE INDEX IF NOT EXISTS links_user_id_idx ON links(user_id);
CREATE INDEX IF NOT EXISTS links_display_order_idx ON links(display_order);