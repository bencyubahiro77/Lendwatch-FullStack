import { Wallet, BarChart3, Brain, CreditCard, Lock, Zap, Github, Twitter, Linkedin,UserPlus, LayoutDashboard, BrainCircuit, BadgeCheck  } from 'lucide-react';

export const stats = [
    { value: '500+', label: 'Active Users' },
    { value: '$2M+', label: 'Loans Tracked' },
    { value: '99.9%', label: 'Uptime' },
    { value: '40%', label: 'Fewer Defaults' },
];

export const faqs = [
  {
    question: 'What is Credora?',
    answer: 'Credora is a comprehensive loan management platform that helps individuals and businesses track loans, manage borrowers, and make data-driven lending decisions with AI-powered insights.',
  },
  {
    question: 'How does the AI recommendation system work?',
    answer: 'Our AI analyzes borrower repayment patterns, loan history, and risk factors to provide intelligent recommendations on lending limits and creditworthiness, helping you make smarter decisions.',
  },
  {
    question: 'Is my financial data secure?',
    answer: 'Absolutely. We use bank-grade encryption, secure authentication with HttpOnly cookies, and follow industry best practices to ensure your data is protected at all times.',
  },
  {
    question: 'Does Credora integrate with Mobile Money?',
    answer: 'Yes! We support MTN Mobile Money (MoMo) integration for seamless payment processing and automated loan repayment tracking.',
  },
  {
    question: 'Can I access Credora on mobile devices?',
    answer: 'Yes, Credora is fully responsive and works perfectly on all devices - smartphones, tablets, and desktops.',
  },
];

export const features = [
  {
    icon: Wallet,
    title: 'Smart Loan Tracking',
    description: 'Track all your loans in one unified dashboard. Monitor amounts, due dates, and repayment status with real-time updates.',
    gradient: 'from-blue-500/15 to-blue-500/5',
  },
  {
    icon: Brain,
    title: 'AI-Powered Insights',
    description: 'Get intelligent recommendations on lending limits and risk assessment based on borrower behavior and repayment history.',
    gradient: 'from-violet-500/15 to-violet-500/5',
  },
  {
    icon: CreditCard,
    title: 'Mobile Money Integration',
    description: 'Seamlessly integrate with MTN MoMo for instant payments and automated loan repayment tracking.',
    gradient: 'from-emerald-500/15 to-emerald-500/5',
  },
  {
    icon: Lock,
    title: 'Bank-Grade Security',
    description: 'Your financial data is protected with industry-leading encryption and secure authentication protocols.',
    gradient: 'from-amber-500/15 to-amber-500/5',
  },
  {
    icon: BarChart3,
    title: 'Advanced Analytics',
    description: 'Visualize your lending portfolio with beautiful charts, trends, and comprehensive financial reports.',
    gradient: 'from-sky-500/15 to-sky-500/5',
  },
  {
    icon: Zap,
    title: 'Instant Notifications',
    description: 'Get real-time alerts for due dates, payments received, and important loan status changes.',
    gradient: 'from-rose-500/15 to-rose-500/5',
  },
];

export const footerLinks = {
  company: [
    { label: 'Our Story', href: '#' },
    { label: 'Careers', href: '#' },
    { label: 'Contact', href: 'mailto:bencyubahiro77@gmail.com' },
  ],
  features: [
    { label: 'Loan Tracking', href: '#features' },
    { label: 'AI Insights', href: '#features' },
    { label: 'MoMo Integration', href: '#features' },
  ],
  resources: [
    { label: 'Documentation', href: '#' },
    { label: 'Help Center', href: '#faq' },
    { label: 'Privacy Policy', href: '#' },
  ],
};

export const socials = [
  { icon: Github, href: '#', label: 'GitHub' },
  { icon: Twitter, href: '#', label: 'Twitter' },
  { icon: Linkedin, href: '#', label: 'LinkedIn' },
]

export const steps = [
    {
        icon: UserPlus,
        number: '01',
        title: 'Create Your Account',
        description: 'Sign up in minutes with secure authentication. Set up your lender profile and configure your preferences.',
    },
    {
        icon: LayoutDashboard,
        number: '02',
        title: 'Add Borrowers & Loans',
        description: 'Easily add borrowers and create loan agreements with amounts, schedules, and repayment terms.',
    },
    {
        icon: BrainCircuit,
        number: '03',
        title: 'Get AI Recommendations',
        description: 'Our AI analyzes repayment patterns and risk factors to give you data-driven lending insights.',
    },
    {
        icon: BadgeCheck,
        number: '04',
        title: 'Collect Payments Instantly',
        description: 'Receive payments via MTN MoMo. Track every transaction automatically in real-time.',
    },
];

export const navLinks = [
  { label: 'Features', href: '#features' },
  { label: 'How It Works', href: '#how-it-works' },
  { label: 'Testimonials', href: '#testimonials' },
  { label: 'FAQ', href: '#faq' },
];

export const testimonials = [
  {
    name: 'Sarah Williams',
    role: 'Small Business Owner',
    content: 'Credora transformed how I manage my business loans. The AI insights help me make better lending decisions, and the MoMo integration makes repayments effortless.',
  },
  {
    name: 'David Smith',
    role: 'Microfinance Manager',
    content: "The analytics dashboard gives us complete visibility into our loan portfolio. We've reduced defaults by 40% since implementing Credora.",
  },
  {
    name: 'Amina Hassan',
    role: 'Financial Advisor',
    content: "I recommend Credora to all my clients who lend money. It's professional, secure, and the automation saves hours every week.",
  },
];

export const companies = ['ACME Corp', 'TechFlow', 'FinanceHub', 'PayStream', 'LoanPro'];