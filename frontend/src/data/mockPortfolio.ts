import type { Portfolio } from '../types/portfolio'

export const mockPortfolio: Portfolio = {
  id: 'demo-1',
  slug: 'demo',
  templateId: 'dark-grid',
  headline: 'Jane Doe',
  summary:
    'A passionate software engineer & UI/UX designer with 5+ years of experience building scalable web applications and intuitive user interfaces. Dedicated to clean code, accessible design, and delightful digital products.',
  isPublished: true,
  education: [
    {
      id: 'e1',
      institution: 'University of Technology',
      degree: 'B.S. Computer Science',
      field: 'Software Systems',
      startDate: '2015',
      endDate: '2019',
      order: 0,
    },
  ],
  experience: [
    {
      id: 'x1',
      company: 'Tech Innovators Inc',
      role: 'Senior Frontend Engineer',
      startDate: '2021',
      endDate: 'Present',
      description:
        'Led the migration to a modern React & Next.js stack. Improved Core Web Vitals and page performance by 40%.',
      order: 0,
    },
    {
      id: 'x2',
      company: 'Web Solutions LLC',
      role: 'Full Stack Developer',
      startDate: '2019',
      endDate: '2021',
      description:
        'Developed responsive client web apps, design systems, and cloud APIs using React, Node.js, and TypeScript.',
      order: 1,
    },
  ],
  projects: [
    {
      id: 'p1',
      title: 'PortfoliAI Platform',
      description:
        'An AI-powered resume to dynamic single-page portfolio generator with multi-provider failover.',
      techStack: ['React', 'TypeScript', 'FastAPI', 'Tailwind CSS'],
      link: 'https://github.com/username/portfoliai-platform',
      order: 0,
    },
    {
      id: 'p2',
      title: 'E-commerce Analytics Hub',
      description:
        'A real-time metrics and analytics dashboard for global merchants with live chart telemetry.',
      techStack: ['React', 'D3.js', 'PostgreSQL', 'Tailwind CSS'],
      link: 'https://github.com/username/analytics-hub',
      order: 1,
    },
  ],
  skills: [
    { id: 's1', name: 'TypeScript', category: 'Languages' },
    { id: 's2', name: 'React', category: 'Frontend' },
    { id: 's3', name: 'Next.js', category: 'Frontend' },
    { id: 's4', name: 'Tailwind CSS', category: 'Frontend' },
    { id: 's5', name: 'Node.js', category: 'Backend' },
    { id: 's6', name: 'FastAPI', category: 'Backend' },
    { id: 's7', name: 'UI/UX Design', category: 'Design' },
    { id: 's8', name: 'Figma', category: 'Design' },
  ],
  achievements: [
    {
      id: 'a1',
      title: 'Best Design Innovation Award',
      description: 'Awarded 1st place in national UI/UX hackathon.',
      date: '2023',
    },
  ],
  links: [
    { id: 'l1', label: 'GitHub', url: 'https://github.com/username' },
    { id: 'l2', label: 'LinkedIn', url: 'https://linkedin.com/in/' },
    { id: 'l3', label: 'Email', url: 'mailto:kaushalsahu.me@gmail.com' },
  ],
}
