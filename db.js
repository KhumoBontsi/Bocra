
// ============================================================
// BOCRA Digital Platform — Database Layer (db.js)
// Uses Supabase for production; falls back to localStorage mock
// ============================================================

const SUPABASE_URL = 'https://ogxrciggczztwzrsikem.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im9neHJjaWdnY3p6dHd6cnNpa2VtIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzQ2MTE0MDEsImV4cCI6MjA5MDE4NzQwMX0.exzXDppQNxqUJYQAHWrxzk6Qecxdzs-R0YMbpRxgHSo';

// ---- Mock Database (localStorage-based for offline/demo mode) ----
class MockDB {
  constructor() {
    this._init();
  }

  _init() {
    if (!localStorage.getItem('bocra_users')) {
      localStorage.setItem('bocra_users', JSON.stringify([
        {
          id: 'admin-001',
          email: 'admin@bocra.org.bw',
          password: 'Admin@2025',
          role: 'admin',
          full_name: 'BOCRA Administrator',
          phone: '+267 395 7755',
          national_id: 'ADMIN001',
          created_at: '2024-01-01T00:00:00Z',
          is_verified: true,
          avatar: null
        },
        {
          id: 'user-001',
          email: 'user@example.com',
          password: 'User@2025',
          role: 'user',
          full_name: 'Keabetswe Motlhabi',
          phone: '+267 71 234 567',
          national_id: '987654321',
          created_at: '2024-06-15T08:30:00Z',
          is_verified: true,
          avatar: null
        }
      ]));
    }

    if (!localStorage.getItem('bocra_complaints')) {
      localStorage.setItem('bocra_complaints', JSON.stringify([
        {
          id: 'CMP-2025-001',
          user_id: 'user-001',
          category: 'network_quality',
          operator: 'BTC Smega',
          description: 'Consistent poor signal quality in Block 8, Gaborone. 4G speeds below 1 Mbps regularly.',
          status: 'under_review',
          priority: 'medium',
          created_at: '2025-03-10T09:00:00Z',
          updated_at: '2025-03-15T14:30:00Z',
          resolution: null,
          attachments: []
        },
        {
          id: 'CMP-2025-002',
          user_id: 'user-001',
          category: 'billing',
          operator: 'Mascom',
          description: 'Overcharged on data bundle — was deducted twice for March bundle.',
          status: 'resolved',
          priority: 'high',
          created_at: '2025-02-20T11:00:00Z',
          updated_at: '2025-03-05T10:00:00Z',
          resolution: 'Refund processed by operator. Credit applied to account.',
          attachments: []
        },
        {
          id: 'CMP-2025-003',
          user_id: 'user-001',
          category: 'unauthorized_charges',
          operator: 'Orange Botswana',
          description: 'Subscribed to premium SMS service without consent. Charged P5/day.',
          status: 'open',
          priority: 'high',
          created_at: '2025-03-25T08:00:00Z',
          updated_at: '2025-03-25T08:00:00Z',
          resolution: null,
          attachments: []
        }
      ]));
    }

    if (!localStorage.getItem('bocra_licenses')) {
      localStorage.setItem('bocra_licenses', JSON.stringify([
        {
          id: 'LIC-2024-5521',
          holder: 'TechComm Solutions (Pty) Ltd',
          type: 'ISP - Class License',
          status: 'active',
          issued: '2024-01-15',
          expires: '2027-01-14',
          coverage: 'National'
        },
        {
          id: 'LIC-2023-4410',
          holder: 'RadioWave FM',
          type: 'Broadcasting - Commercial Radio',
          status: 'active',
          issued: '2023-06-01',
          expires: '2026-05-31',
          coverage: 'Greater Gaborone'
        },
        {
          id: 'LIC-2022-3301',
          holder: 'PostNet Franchise BW',
          type: 'Postal - Courier Services',
          status: 'expiring_soon',
          issued: '2022-04-10',
          expires: '2025-04-09',
          coverage: 'Urban Areas'
        }
      ]));
    }

    if (!localStorage.getItem('bocra_news')) {
      localStorage.setItem('bocra_news', JSON.stringify([
        {
          id: 'news-001',
          title: 'BOCRA Launches Enhanced Quality of Service Monitoring Platform',
          category: 'Technology',
          excerpt: 'BOCRA has deployed a state-of-the-art QoS monitoring system to track mobile and broadband network performance nationwide, ensuring operators meet minimum service standards.',
          content: 'The Botswana Communications Regulatory Authority (BOCRA) has officially launched its enhanced Quality of Service (QoS) Monitoring Platform. The system provides real-time tracking of mobile network performance, data speeds, and service availability across all licensed operators in Botswana. Citizens can now visit the BOCRA QoS portal to view live network performance maps. Operators found repeatedly failing to meet minimum standards face regulatory fines under the Communications Regulatory Authority Act.',
          author: 'BOCRA Communications Desk',
          date: '2025-03-15',
          image: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=600&q=80',
          tags: ['QoS', 'Network', 'Technology'],
          views: 1243,
          featured: true
        },
        {
          id: 'news-002',
          title: 'BOCRA Issues New Data Protection Guidelines for Telecom Operators',
          category: 'Regulation',
          excerpt: 'New guidelines align Botswana\'s telecom sector with the Data Protection Act 2018, mandating stronger cybersecurity protocols and user data rights.',
          content: 'BOCRA has published comprehensive data protection guidelines targeting all licensed telecommunications operators. The guidelines, which take effect from April 2025, require operators to implement end-to-end encryption for customer communications, establish clear data breach notification procedures (within 72 hours), and appoint Data Protection Officers. These measures align with the Botswana Data Protection Act of 2018 and bring the country in line with international best practices including GDPR.',
          author: 'Legal & Regulatory Affairs',
          date: '2025-03-08',
          image: 'https://images.unsplash.com/photo-1563986768609-322da13575f3?w=600&q=80',
          tags: ['Data Protection', 'Regulation', 'Cybersecurity'],
          views: 892,
          featured: true
        },
        {
          id: 'news-003',
          title: 'Internet Penetration in Botswana Reaches 74% — BOCRA Report',
          category: 'Statistics',
          excerpt: 'The latest BOCRA Telecoms Statistics report shows significant growth in internet subscribers, with mobile broadband driving the surge in connectivity.',
          content: 'According to BOCRA\'s Q4 2024 Telecommunications Statistics Report, Botswana\'s internet penetration rate has reached 74%, up from 67% in 2023. Mobile broadband continues to be the primary access method, accounting for 89% of all internet connections. The number of active mobile subscribers stands at 4.1 million. Average mobile data speeds have improved by 23% year-on-year, while fixed broadband penetration remains at 8.2% of households.',
          author: 'Research & Statistics Unit',
          date: '2025-02-28',
          image: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=600&q=80',
          tags: ['Statistics', 'Internet', 'Growth'],
          views: 2105,
          featured: false
        },
        {
          id: 'news-004',
          title: 'BOCRA Streamlines Type Approval Process for Electronic Devices',
          category: 'Policy',
          excerpt: 'A new online type approval portal reduces device approval timelines from 90 days to 21 days, benefiting importers and manufacturers.',
          content: 'BOCRA has unveiled a fully digitized Type Approval process that significantly reduces the time required for electronic device approvals. The new online portal allows manufacturers and importers to submit applications, upload technical documentation, and track approval status in real-time. The initiative reduces the average approval timeline from 90 days to just 21 working days. Over 300 device models have already been approved through the new system since its soft launch in January 2025.',
          author: 'Spectrum & Type Approval Division',
          date: '2025-02-14',
          image: 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=600&q=80',
          tags: ['Type Approval', 'Digital', 'Policy'],
          views: 674,
          featured: false
        },
        {
          id: 'news-005',
          title: 'ITU Capacity Building Workshop Held in Gaborone',
          category: 'Events',
          excerpt: 'BOCRA partnered with the International Telecommunication Union to host a regional workshop on spectrum management and 5G readiness.',
          content: 'Gaborone hosted a three-day ITU Capacity Building Workshop on Spectrum Management and 5G Network Planning, attended by regulatory officials from 12 SADC member states. The workshop, organized jointly by BOCRA and the International Telecommunication Union (ITU), covered topics including spectrum auction frameworks, interference management, and roadmaps for 5G deployment in developing economies. BOCRA\'s Director General delivered the keynote address, highlighting Botswana\'s progress toward a digital economy.',
          author: 'International Relations',
          date: '2025-01-22',
          image: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=600&q=80',
          tags: ['ITU', 'Events', '5G', 'Workshop'],
          views: 531,
          featured: false
        },
        {
          id: 'news-006',
          title: 'Ms. Basedi Mosinyi: Botswana\'s Candidate for ITU Radio Regulation Board',
          category: 'Announcement',
          excerpt: 'BOCRA urges all stakeholders to support Botswana\'s nomination of Ms. Basedi Mosinyi to the ITU Radio Regulation Board.',
          content: 'The Botswana Communications Regulatory Authority (BOCRA) calls on all member states and stakeholders to support the candidacy of Ms. Basedi Mosinyi for the International Telecommunication Union (ITU) Radio Regulation Board (RRB). Ms. Mosinyi brings over 20 years of experience in telecommunications regulation and spectrum management. Her election to the RRB would represent a significant milestone for SADC and Africa\'s voice in global spectrum governance.',
          author: 'Office of the Director General',
          date: '2025-03-20',
          image: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=600&q=80',
          tags: ['ITU', 'Leadership', 'International'],
          views: 1876,
          featured: true
        }
      ]));
    }

    if (!localStorage.getItem('bocra_notifications')) {
      localStorage.setItem('bocra_notifications', JSON.stringify([]));
    }

    if (!localStorage.getItem('bocra_session')) {
      localStorage.setItem('bocra_session', JSON.stringify(null));
    }
  }

  // ---- AUTH ----
  async signIn(email, password) {
    const users = JSON.parse(localStorage.getItem('bocra_users'));
    const user = users.find(u => u.email === email && u.password === password);
    if (!user) return { error: { message: 'Invalid email or password.' }, data: null };
    const session = { user: { ...user, password: undefined }, token: 'mock-jwt-' + Date.now() };
    localStorage.setItem('bocra_session', JSON.stringify(session));
    return { data: session, error: null };
  }

  async signUp(email, password, metadata) {
    const users = JSON.parse(localStorage.getItem('bocra_users'));
    if (users.find(u => u.email === email)) {
      return { error: { message: 'An account with this email already exists.' }, data: null };
    }
    const newUser = {
      id: 'user-' + Date.now(),
      email,
      password,
      role: 'user',
      full_name: metadata.full_name || '',
      phone: metadata.phone || '',
      national_id: metadata.national_id || '',
      created_at: new Date().toISOString(),
      is_verified: false,
      avatar: null
    };
    users.push(newUser);
    localStorage.setItem('bocra_users', JSON.stringify(users));
    const session = { user: { ...newUser, password: undefined }, token: 'mock-jwt-' + Date.now() };
    localStorage.setItem('bocra_session', JSON.stringify(session));
    return { data: session, error: null };
  }

  async signOut() {
    localStorage.setItem('bocra_session', JSON.stringify(null));
    return { error: null };
  }

  getSession() {
    return JSON.parse(localStorage.getItem('bocra_session'));
  }

  // ---- COMPLAINTS ----
  async getComplaints(userId = null) {
    let complaints = JSON.parse(localStorage.getItem('bocra_complaints'));
    if (userId) complaints = complaints.filter(c => c.user_id === userId);
    return { data: complaints, error: null };
  }

  async createComplaint(data) {
    const complaints = JSON.parse(localStorage.getItem('bocra_complaints'));
    const complaint = {
      id: 'CMP-' + new Date().getFullYear() + '-' + String(complaints.length + 1).padStart(3, '0'),
      ...data,
      status: 'open',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      resolution: null,
      attachments: []
    };
    complaints.push(complaint);
    localStorage.setItem('bocra_complaints', JSON.stringify(complaints));
    return { data: complaint, error: null };
  }

  async updateComplaint(id, updates) {
    const complaints = JSON.parse(localStorage.getItem('bocra_complaints'));
    const idx = complaints.findIndex(c => c.id === id);
    if (idx === -1) return { error: { message: 'Complaint not found' }, data: null };
    complaints[idx] = { ...complaints[idx], ...updates, updated_at: new Date().toISOString() };
    localStorage.setItem('bocra_complaints', JSON.stringify(complaints));
    return { data: complaints[idx], error: null };
  }

  // ---- LICENSES ----
  async getLicenses() {
    const licenses = JSON.parse(localStorage.getItem('bocra_licenses'));
    return { data: licenses, error: null };
  }

  async verifyLicense(id) {
    const licenses = JSON.parse(localStorage.getItem('bocra_licenses'));
    const lic = licenses.find(l => l.id === id);
    return { data: lic || null, error: lic ? null : { message: 'License not found' } };
  }

  // ---- NEWS ----
  async getNews(featured = false) {
    let news = JSON.parse(localStorage.getItem('bocra_news'));
    if (featured) news = news.filter(n => n.featured);
    return { data: news.sort((a, b) => new Date(b.date) - new Date(a.date)), error: null };
  }

  async createNews(data) {
    const news = JSON.parse(localStorage.getItem('bocra_news'));
    const item = {
      id: 'news-' + Date.now(),
      ...data,
      date: new Date().toISOString().split('T')[0],
      views: 0
    };
    news.unshift(item);
    localStorage.setItem('bocra_news', JSON.stringify(news));
    return { data: item, error: null };
  }

  // ---- USERS (admin) ----
  async getUsers() {
    const users = JSON.parse(localStorage.getItem('bocra_users'));
    return { data: users.map(u => ({ ...u, password: undefined })), error: null };
  }

  async updateUser(id, updates) {
    const users = JSON.parse(localStorage.getItem('bocra_users'));
    const idx = users.findIndex(u => u.id === id);
    if (idx === -1) return { error: { message: 'User not found' }, data: null };
    users[idx] = { ...users[idx], ...updates };
    localStorage.setItem('bocra_users', JSON.stringify(users));
    const session = this.getSession();
    if (session && session.user.id === id) {
      session.user = { ...users[idx], password: undefined };
      localStorage.setItem('bocra_session', JSON.stringify(session));
    }
    return { data: { ...users[idx], password: undefined }, error: null };
  }

  // Stats
  async getStats() {
    const complaints = JSON.parse(localStorage.getItem('bocra_complaints'));
    const users = JSON.parse(localStorage.getItem('bocra_users'));
    const licenses = JSON.parse(localStorage.getItem('bocra_licenses'));
    return {
      data: {
        total_complaints: complaints.length,
        open_complaints: complaints.filter(c => c.status === 'open').length,
        resolved_complaints: complaints.filter(c => c.status === 'resolved').length,
        total_users: users.filter(u => u.role === 'user').length,
        active_licenses: licenses.filter(l => l.status === 'active').length,
        pending_licenses: licenses.filter(l => l.status === 'expiring_soon').length
      },
      error: null
    };
  }
}

// Export global DB instance
const db = new MockDB();
window.db = db;
