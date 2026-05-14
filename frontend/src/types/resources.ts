import { FieldConfig } from "./util";

export interface Alum {
  id: string;
  club_id: string;
  name: string;
  graduation_year?: number;
  club_position?: string;
  major?: string;
  location?: string;
  current_position?: string;
  current_company?: string;
  email?: string;
  phone?: string;
  linkedin?: string;
  notes?: string;
}

export const alumFields: FieldConfig[] = [
  { name: "name", label: "Name", type: "text", required: true },
  { name: "graduation_year", label: "Graduation Year", type: "number" },
  { name: "club_position", label: "Club Position", type: "text" },
  { name: "major", label: "Major", type: "text" },
  { name: "current_company", label: "Current Company", type: "text" },
  { name: "current_position", label: "Current Position", type: "text" },
  { name: "email", label: "Email", type: "text" },
  { name: "phone", label: "Phone", type: "text" },
  { name: "linkedin", label: "LinkedIn Profile", type: "text" },
  { name: "location", label: "Location", type: "text" },
  { name: "notes", label: "Notes", type: "textarea" },
];

export interface Account {
  id: string;
  club_id: string;
  username?: string;
  password?: string; // For security, passwords should be hashed and handled securely, for MVP just storing a string
  password_handler?: string; // name of person who has the password
  email?: string;
  platform: string;
}

export const accountFields: FieldConfig[] = [
  { name: "platform", label: "Platform", type: "text", required: true },
  { name: "username", label: "Username", type: "text" },
  { name: "password", label: "Password", type: "text" },
  { name: "password_handler", label: "Password Handler", type: "text" },
  { name: "email", label: "Email", type: "text" },
];
