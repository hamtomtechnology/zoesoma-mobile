import { ArrowUpRight, BriefcaseBusiness, Building2, CreditCard, FileBarChart, FileText, Layers3, Newspaper, ShieldCheck, ShoppingBag, Store, UsersRound, WalletCards } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';

const portalSets = {
  network_user: [
    ['network', 'Members Portal', 'Network, registrations and rank activity.', UsersRound],
    ['earnings', 'Earnings', 'Backend-recorded earnings and commissions.', WalletCards],
    ['projects', 'My Projects', 'Authorized project participation and updates.', BriefcaseBusiness],
    ['membership-card', 'Membership Card', 'View your current virtual membership card.', CreditCard]
  ],
  client: [
    ['projects', 'Client Portal', 'Investments, projects and project updates.', BriefcaseBusiness],
    ['account', 'Account security', 'Profile and authenticated session controls.', ShieldCheck]
  ],
  student: [
    ['projects', 'Student projects', 'View your linked agricultural projects and progress.', BriefcaseBusiness],
    ['account', 'Account security', 'Profile and authenticated session controls.', ShieldCheck]
  ],
  project_manager: [
    ['projects', 'Project Manager', 'Batches, assignments and project updates.', Layers3],
    ['account', 'Account security', 'Profile and authenticated session controls.', ShieldCheck]
  ],
  shop_operator: [
    ['shop', 'Shop Portal', 'Buyers, sales and checkout operations.', ShoppingBag],
    ['account', 'Account security', 'Profile and authenticated session controls.', ShieldCheck]
  ],
  franchise_manager: [
    ['shop', 'Shop Portal', 'Assigned shops, buyers and sales.', ShoppingBag],
    ['account', 'Account security', 'Profile and authenticated session controls.', ShieldCheck]
  ],
  administrator: [
    ['admin-members', 'All Members', 'Review authorized member records.', UsersRound],
    ['admin-member-applications', 'Member Applications', 'Review registrations through the existing approval workflow.', FileText],
    ['admin-rank-management', 'Rank Management', 'Review current ranks and qualification progress.', WalletCards],
    ['admin-network-structure', 'Network Structure', 'Review the live member network.', UsersRound],
    ['admin-clients', 'All Clients', 'Review approved and pending client records.', UsersRound],
    ['admin-client-registrations', 'Client Registrations', 'Review client registration records.', FileText],
    ['admin-client-inductions', 'Client Inductions', 'Track civil-servant induction records.', FileText],
    ['admin-promotions', 'Promotions', 'Review official promotion history.', WalletCards],
    ['admin-reports', 'Reports', 'Review earnings and operational records.', FileBarChart],
    ['admin-activity', 'Activity Log', 'Review recent administrative activity.', FileText],
    ['admin-users', 'Admin Users', 'Review authorized administrator controls.', UsersRound],
    ['admin-settings', 'System Settings', 'Review protected system settings.', ShieldCheck],
    ['admin-assisted-registrations', 'Assisted Registration', 'Register members or clients under an existing member.', UsersRound],
    ['admin-projects', 'Client Corner', 'Manage batches and project assignments.', Layers3],
    ['admin-cards', 'Membership Cards', 'View issued membership cards.', CreditCard],
    ['admin-shop-assignments', 'Shop Assignments', 'Review shops and assigned operators.', Store],
    ['admin-news', 'News', 'Manage published company updates.', Newspaper],
    ['account', 'Account security', 'Profile and authenticated session controls.', ShieldCheck]
  ],
  managing_director: [
    ['admin-members', 'All Members', 'Review authorized member records.', UsersRound],
    ['admin-member-applications', 'Member Applications', 'Review registrations through the existing approval workflow.', FileText],
    ['admin-rank-management', 'Rank Management', 'Review current ranks and qualification progress.', WalletCards],
    ['admin-network-structure', 'Network Structure', 'Review the live member network.', UsersRound],
    ['admin-clients', 'All Clients', 'Review approved and pending client records.', UsersRound],
    ['admin-client-registrations', 'Client Registrations', 'Review client registration records.', FileText],
    ['admin-client-inductions', 'Client Inductions', 'Track civil-servant induction records.', FileText],
    ['admin-promotions', 'Promotions', 'Review official promotion history.', WalletCards],
    ['admin-reports', 'Reports', 'Review earnings and operational records.', FileBarChart],
    ['admin-activity', 'Activity Log', 'Review recent administrative activity.', FileText],
    ['admin-users', 'Admin Users', 'Review authorized administrator controls.', UsersRound],
    ['admin-settings', 'System Settings', 'Review protected system settings.', ShieldCheck],
    ['admin-assisted-registrations', 'Assisted Registration', 'Register members or clients under an existing member.', UsersRound],
    ['admin-projects', 'Client Corner', 'Manage batches and project assignments.', Layers3],
    ['admin-cards', 'Membership Cards', 'View issued membership cards.', CreditCard],
    ['admin-shop-assignments', 'Shop Assignments', 'Review shops and assigned operators.', Store],
    ['admin-news', 'News', 'Manage published company updates.', Newspaper],
    ['admin-operations', 'Operations', 'Open the full management workspace.', Building2]
  ]
};

export default function PortalsPage() {
  const { user } = useAuthStore();
  const cards = ['managing_director', 'project_manager'].includes(user?.role)
    ? portalSets.managing_director
    : (portalSets[user?.role] || portalSets.client);
  return <div className="page-stack">
    <header className="page-heading"><div><p className="eyebrow">ZOESOMA WORKSPACE</p><h1>Your portals</h1><p>Open an authorized workspace without changing your existing account or permissions.</p></div></header>
    <section className="portal-grid" aria-label="Authorized portals">
      {cards.map(([path, title, description, Icon]) => <Link to={`/${path}`} className="portal-card" key={path}>
        <span className="portal-card__icon"><Icon size={21} /></span><span className="portal-card__body"><strong>{title}</strong><small>{description}</small></span><ArrowUpRight size={18} />
      </Link>)}
    </section>
    <section className="notice notice--info"><FileText size={17} /><span>Information and financial calculations are loaded from the existing Zoesoma backend.</span></section>
  </div>;
}
