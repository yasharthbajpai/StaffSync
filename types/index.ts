export type Role = 'employee' | 'manager' | 'hr' | 'ceo'

export interface Profile {
  id: string
  full_name: string
  email: string
  role: Role
  department: string
  join_date: string
  avatar_url: string | null
}

export interface Attendance {
  id: string
  employee_id: string
  date: string
  check_in: string | null
  check_out: string | null
  hours_worked: number | null
  status: 'present' | 'absent' | 'half-day' | 'on-leave'
}

export interface DailyTask {
  id: string
  employee_id: string
  date: string
  primary_task: string
  working_on: string
  expected_free_time: string | null
  completion_percent: number
}

export interface Feedback {
  id: string
  employee_id: string
  given_by: string
  date: string
  punctuality_rating: number
  work_quality_rating: number
  communication_rating: number
  teamwork_rating: number
  initiative_rating: number
  overall_rating: number
  remarks: string
  goals_next_month: string
  reviewer?: Profile
}

export interface Leave {
  id: string
  employee_id: string
  from_date: string
  to_date: string
  reason: string
  status: 'pending' | 'approved' | 'rejected'
  approved_by: string | null
  employee?: Profile
}
