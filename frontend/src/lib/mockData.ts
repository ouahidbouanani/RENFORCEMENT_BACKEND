export interface Submission {
  id: string;
  fullName: string;
  email: string;
  department: "IT" | "RH" | "Finance" | "Marketing" | "Autre";
  message: string;
  privacyAccepted: boolean;
  termsAccepted: boolean;
  newsletter: boolean;
  date: string;
  status: "new" | "reviewed";
}

export const mockSubmissions: Submission[] = [
  {
    id: "SUB-001",
    fullName: "Jean Dupont",
    email: "jean.dupont@treefrog.fr",
    department: "IT",
    message: "Requesting new monitor setup for workstation.",
    privacyAccepted: true,
    termsAccepted: true,
    newsletter: true,
    date: "2024-05-15T10:00:00Z",
    status: "new",
  },
  {
    id: "SUB-002",
    fullName: "Marie Curie",
    email: "marie.curie@treefrog.fr",
    department: "RH",
    message: "Updated employee handbook for review.",
    privacyAccepted: true,
    termsAccepted: true,
    newsletter: false,
    date: "2024-05-14T14:30:00Z",
    status: "reviewed",
  },
  {
    id: "SUB-003",
    fullName: "Pierre Martin",
    email: "pierre.martin@treefrog.fr",
    department: "Finance",
    message: "Quarterly expense report submission.",
    privacyAccepted: true,
    termsAccepted: true,
    newsletter: true,
    date: "2024-05-13T09:15:00Z",
    status: "new",
  },
  {
    id: "SUB-004",
    fullName: "Sophie Bernard",
    email: "sophie.bernard@treefrog.fr",
    department: "Marketing",
    message: "Social media campaign assets for Q3.",
    privacyAccepted: true,
    termsAccepted: true,
    newsletter: true,
    date: "2024-05-12T16:45:00Z",
    status: "reviewed",
  },
  {
    id: "SUB-005",
    fullName: "Lucas Petit",
    email: "lucas.petit@treefrog.fr",
    department: "Autre",
    message: "General inquiry about office supplies.",
    privacyAccepted: true,
    termsAccepted: true,
    newsletter: false,
    date: "2024-05-10T11:20:00Z",
    status: "new",
  },
];
