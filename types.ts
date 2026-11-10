
export interface Sermon {
  id: string;
  title: string;
  speaker: string;
  date: string;
  duration: string;
  series: string;
  image: string;
  tags: string[];
  videoId?: string;
  url?: string;
}

export interface Event {
  id: string;
  title: string;
  category: 'Crusade' | 'Conference' | 'Youth' | 'Prayer';
  date: { month: string; day: string };
  location: string;
  time: string;
  description: string;
  image: string;
}

export type ProgramType = 'service' | 'event' | 'special_program';
export type ProgramStatus = 'published' | 'draft';
export type ServiceDay =
  | 'Sunday'
  | 'Monday'
  | 'Tuesday'
  | 'Wednesday'
  | 'Thursday'
  | 'Friday'
  | 'Saturday';

export interface ProgramRow {
  id: string;
  title: string;
  description: string;
  location: string;
  type: ProgramType;
  start_datetime: string;
  end_datetime: string | null;
  date: string;
  start_time: string | null;
  end_time: string | null;
  flyer_image_url: string | null;
  program_type: ProgramType;
  service_day: ServiceDay | null;
  is_featured: boolean;
  status: ProgramStatus;
  created_at: string;
  updated_at?: string;
}

export interface ProgramUpsertInput {
  title: string;
  description: string;
  location: string;
  type: ProgramType;
  start_datetime: string;
  end_datetime?: string | null;
  date: string;
  start_time?: string | null;
  end_time?: string | null;
  flyer_image_url?: string | null;
  program_type: ProgramType;
  service_day?: ServiceDay | null;
  is_featured?: boolean;
  status: ProgramStatus;
}

// Backward-compatible aliases while migrating from events to programs
export type EventStatus = ProgramStatus;
export type EventRow = ProgramRow;
export type EventUpsertInput = ProgramUpsertInput;

export interface Leader {
  id: string;
  name: string;
  role: string;
  bio: string;
  image: string;
  quote?: string;
}
