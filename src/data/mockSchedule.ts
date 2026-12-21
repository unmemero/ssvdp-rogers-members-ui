import type { MockUser, SignupSheet } from '../types/portal';

export const MOCK_USERS: readonly MockUser[] = [
  {
    id: 'member-maria',
    name: 'Maria Lopez',
    email: 'maria.lopez@svdprogers.org',
    roles: ['member'],
  },
  {
    id: 'member-john',
    name: 'John Smith',
    email: 'john.smith@svdprogers.org',
    roles: ['member', 'treasurer'],
  },
  {
    id: 'member-elena',
    name: 'Elena Garcia',
    email: 'elena.garcia@svdprogers.org',
    roles: ['member', 'call-intake'],
  },
] as const;

export const INITIAL_SIGNUP_SHEETS: SignupSheet[] = [
  {
    id: 'sheet-helpline-dec',
    title: 'Helpline & Call-Intake Shifts',
    description:
      'Weekly volunteer coverage for neighbor helpline calls, intake triage, and bilingual follow-ups.',
    createdBy: 'John Smith (Treasurer)',
    slots: [
      {
        id: 'slot-mon-am',
        date: '2026-12-21',
        timeLabel: '9:00 AM – 12:00 PM',
        task: 'Morning Helpline Intake',
        capacity: 2,
        signups: [
          {
            id: 'signup-1',
            memberId: 'member-maria',
            memberName: 'Maria Lopez',
            note: 'Bilingual EN/ES calls',
            signedUpAt: '2026-12-10',
          },
        ],
      },
      {
        id: 'slot-wed-pm',
        date: '2026-12-23',
        timeLabel: '1:00 PM – 4:00 PM',
        task: 'Afternoon Helpline Follow-ups',
        capacity: 2,
        signups: [
          {
            id: 'signup-2',
            memberId: 'member-john',
            memberName: 'John Smith',
            note: 'Utility pledge checks',
            signedUpAt: '2026-12-11',
          },
          {
            id: 'signup-3',
            memberId: 'member-elena',
            memberName: 'Elena Garcia',
            note: '',
            signedUpAt: '2026-12-12',
          },
        ],
      },
      {
        id: 'slot-fri-am',
        date: '2026-12-25',
        timeLabel: '9:30 AM – 11:30 AM',
        task: 'Emergency Callback Monitor',
        capacity: 1,
        signups: [],
      },
    ],
  },
  {
    id: 'sheet-pantry-prep',
    title: 'Food Pantry & Home Visit Prep',
    description:
      'Support pantry sorting, supply staging, and two-Vincentian home visit preparation.',
    createdBy: 'John Smith (Treasurer)',
    slots: [
      {
        id: 'slot-sat-prep',
        date: '2026-12-26',
        timeLabel: '8:30 AM – 11:00 AM',
        task: 'Pantry Bag Staging',
        capacity: 4,
        signups: [
          {
            id: 'signup-4',
            memberId: 'member-elena',
            memberName: 'Elena Garcia',
            note: 'Can bring extra totes',
            signedUpAt: '2026-12-12',
          },
        ],
      },
      {
        id: 'slot-tue-visits',
        date: '2026-12-29',
        timeLabel: '5:30 PM – 7:30 PM',
        task: 'Home Visit Pair A',
        capacity: 2,
        signups: [],
      },
    ],
  },
];
