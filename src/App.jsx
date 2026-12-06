import { useEffect, useMemo, useState } from 'react';

const initialLeads = [
  { id: 1, name: 'Aarav Sharma', company: 'Northstar Labs', email: 'aarav@example.com', value: 42000, stage: 'Qualified', activities: [{ id: 11, type: 'Email', note: 'Sent the product introduction email.', date: '2026-12-04' }] },
  { id: 2, name: 'Maya Patel', company: 'Brightwave Studio', email: 'maya@example.com', value: 28500, stage: 'Proposal', activities: [{ id: 12, type: 'Call', note: 'Discussed project requirements.', date: '2026-12-03' }] },
  { id: 3, name: 'Rohan Das', company: 'Vertex Systems', email: 'rohan@example.com', value: 18000, stage: 'New', activities: [] },
  { id: 4, name: 'Isha Roy', company: 'Cloudline Tech', email: 'isha@example.com', value: 56000, stage: 'Won', activities: [{ id: 13, type: 'Meeting', note: 'Confirmed the order.', date: '2026-12-02' }] }
];
const stages = ['New', 'Qualified', 'Proposal', 'Won', 'Lost'];
const roles = ['Admin', 'Manager', 'Sales Representative'];

export default function App() {
  const [leads, setLeads] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('pulse-crm-leads'));
      return Array.isArray(saved) ? saved.map(l => ({ ...l, activities: l.activities || [] })) : initialLeads;
    } catch { return initialLeads; }
  });
  const [role, setRole] = useState(() => localStorage.getItem('pulse-crm-role') || 'Admin');
  const [activePage, setActivePage] = useState('Overview');
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('All');
  const [editing, setEditing] = useState(null);
  const [selectedLead, setSelectedLead] = useState(null);
  const [activityForm, setActivityForm] = useState({ type: 'Email', note: '' });
  const [form, setForm] = useState({ name: '', company: '', email: '', value: '', stage: 'New' });

  useEffect(() => localStorage.setItem('pulse-crm-leads', JSON.stringify(leads)), [leads]);
  useEffect(() => localStorage.setItem('pulse-crm-role', role), [role]);

  const visibleLeads = useMemo(() => leads.filter(l => {
    const matches = `${l.name} ${l.company} ${l.email}`.toLowerCase().includes(search.toLowerCase());
    return matches && (filter === 'All' || l.stage === filter);
  }), [leads, search, filter]);
  const totalValue = leads.filter(l => l.stage !== 'Lost').reduce((sum, l) => sum + Number(l.value), 0);
  const wonValue = leads.filter(l => l.stage === 'Won').reduce((sum, l) => sum + Number(l.value), 0);
  const canEdit = role === 'Admin' || role === 'Manager';
  const canDelete = role === 'Admin';

  function resetForm() {
    setForm({ name: '', company: '', email: '', value: '', stage: 'New' });
    setEditing(null);
  }
  function submit(e) {
    e.preventDefault();
    if (!form.name.trim() || !form.company.trim() || !form.email.trim()) return;
    const oldLead = leads.find(l => l.id === editing);
    const item = { ...form, value: Number(form.value) || 0, id: editing ?? Date.now(), activities: oldLead?.activities || [] };
    setLeads(current => editing ? current.map(l => l.id === editing ? item : l) : [item, ...current]);
    resetForm();
  }
  function edit(lead) {
    setEditing(lead.id);
    setForm({ name: lead.name, company: lead.company, email: lead.email, value: lead.value, stage: lead.stage });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
  function addActivity(e) {
    e.preventDefault();
    if (!selectedLead || !activityForm.note.trim()) return;
    const activity = { id: Date.now(), type: activityForm.type, note: activityForm.note.trim(), date: new Date().toISOString().slice(0, 10) };
    setLeads(current => current.map(l => l.id === selectedLead.id ? { ...l, activities: [activity, ...(l.activities || [])] } : l));
    setSelectedLead(current => ({ ...current, activities: [activity, ...(current.activities || [])] }));
    setActivityForm({ type: 'Email', note: '' });
  }
  const stageCounts = stages.map(stage => ({ stage, count: leads.filter(l => l.stage === stage).length }));
  const maxStageCount = Math.max(1, ...stageCounts.map(x => x.count));

  return <div className="app">
    <aside className="sidebar">
      <div className="brand">
        <span className="brand-icon">P</span>
        <span>Pulse <span className="muted">CRM</span></span>
      </div>

      <p className="side-label">WORKSPACE</p>

      <button
        className={`nav ${activePage === 'Overview' ? 'active' : ''}`}
        onClick={() => setActivePage('Overview')}
      >
        ▦ &nbsp; Overview
      </button>

      <button
        className={`nav ${activePage === 'Leads' ? 'active' : ''}`}
        onClick={() => setActivePage('Leads')}
      >
        ♧ &nbsp; Leads
      </button>

      <button
        className={`nav ${activePage === 'Reports' ? 'active' : ''}`}
        onClick={() => setActivePage('Reports')}
      >
        ▤ &nbsp; Reports
      </button>

      <div className="side-bottom">
        <div className="avatar">A</div>
        <div>
          <b>Administrator</b>
          <small>CRM Workspace</small>
        </div>
      </div>
    </aside>
    <main className="main">
      <header className="topbar">
        <div>
          <span className="eyebrow">WORKSPACE / {activePage.toUpperCase()}</span>
          <h1>
            {activePage === 'Overview'
              ? 'Sales overview'
              : activePage === 'Leads'
              ? 'Lead management'
              : 'Sales reports'}
          </h1>
        </div>

        <div className="role-switch">
          <label htmlFor="role">Demo role</label>
          <select
            id="role"
            value={role}
            onChange={e => setRole(e.target.value)}
          >
            {roles.map(r => <option key={r}>{r}</option>)}
          </select>
        </div>
      </header>
      {activePage === 'Overview' && <>
        <section className="stats">
          <article className="stat"><span>Total leads</span><strong>{leads.length}</strong><small>All customer prospects</small></article>
          <article className="stat"><span>Qualified leads</span><strong>{leads.filter(l => l.stage === 'Qualified').length}</strong><small>Ready for next step</small></article>
          <article className="stat"><span>Won deals</span><strong>{leads.filter(l => l.stage === 'Won').length}</strong><small>Successfully converted</small></article>
          <article className="stat"><span>Pipeline value</span><strong>₹{totalValue.toLocaleString('en-IN')}</strong><small>Won deals: ₹{wonValue.toLocaleString('en-IN')}</small></article>
        </section>
        <section className="panel"><div className="panel-heading"><div><h2>Sales performance</h2><p>Number of leads in each deal stage</p></div></div>
          <div className="performance-chart">{stageCounts.map(item => <div className="performance-row" key={item.stage}><span>{item.stage}</span><div className="performance-track"><div className={'performance-fill '+item.stage.toLowerCase()} style={{ width: `${item.count / maxStageCount * 100}%` }} /></div><b>{item.count}</b></div>)}</div>
        </section>
      </>}
      {activePage === 'Leads' && <>
        <section className="panel"><div className="panel-heading"><div><h2>{editing ? 'Update lead' : 'Add a lead'}</h2><p>Keep your customer pipeline up to date.</p></div></div>
          <form className="lead-form" onSubmit={submit}>
            <input placeholder="Full name" value={form.name} onChange={e => setForm({...form, name:e.target.value})} required />
            <input placeholder="Company" value={form.company} onChange={e => setForm({...form, company:e.target.value})} required />
            <input type="email" placeholder="Email address" value={form.email} onChange={e => setForm({...form, email:e.target.value})} required />
            <input type="number" min="0" placeholder="Deal value (₹)" value={form.value} onChange={e => setForm({...form, value:e.target.value})} />
            <select value={form.stage} onChange={e => setForm({...form, stage:e.target.value})}>{stages.map(s => <option key={s}>{s}</option>)}</select>
            <div className="form-actions"><button className="primary">{editing ? 'Save changes' : '+ Add lead'}</button>{editing && <button type="button" className="secondary" onClick={resetForm}>Cancel</button>}</div>
          </form>
        </section>
        <section className="panel"><div className="panel-heading table-heading"><div><h2>Lead management</h2><p>Search, update and manage your prospects.</p></div><span className="count">{visibleLeads.length} records</span></div>
          <div className="toolbar"><input className="search" placeholder="Search name, company or email..." value={search} onChange={e => setSearch(e.target.value)} /><select value={filter} onChange={e => setFilter(e.target.value)}><option>All</option>{stages.map(s => <option key={s}>{s}</option>)}</select></div>
          <div className="table-wrap"><table><thead><tr><th>CONTACT</th><th>COMPANY</th><th>DEAL VALUE</th><th>STAGE</th><th>ACTIVITIES</th><th>ACTIONS</th></tr></thead><tbody>
            {visibleLeads.map(l => <tr key={l.id}><td><strong>{l.name}</strong><small>{l.email}</small></td><td>{l.company}</td><td>₹{Number(l.value).toLocaleString('en-IN')}</td><td><span className={'pill '+l.stage.toLowerCase()}>{l.stage}</span></td><td><button className="text-btn" onClick={() => setSelectedLead(l)}>View ({(l.activities || []).length})</button></td><td>{canEdit && <button className="text-btn" onClick={() => edit(l)}>Edit</button>}{canDelete && <button className="text-btn danger" onClick={() => setLeads(leads.filter(x => x.id !== l.id))}>Delete</button>}</td></tr>)}
            {visibleLeads.length === 0 && <tr><td colSpan="6" className="empty">No leads found. Add a lead or change your search.</td></tr>}
          </tbody></table></div>
          <p className="permission-note">Current role: <b>{role}</b>. {role === 'Admin' ? 'You can add, edit and delete leads.' : role === 'Manager' ? 'You can add and edit leads; deletion is restricted to Admin.' : 'You can add and view leads; editing and deletion are restricted.'}</p>
        </section>
      </>}
      {activePage === 'Reports' && <>
        <section className="stats">
          <article className="stat">
            <span>Total leads</span>
            <strong>{leads.length}</strong>
            <small>All customer prospects</small>
          </article>

          <article className="stat">
            <span>Qualified leads</span>
            <strong>{leads.filter(l => l.stage === 'Qualified').length}</strong>
            <small>Ready for next step</small>
          </article>

          <article className="stat">
            <span>Won deals</span>
            <strong>{leads.filter(l => l.stage === 'Won').length}</strong>
            <small>Successfully converted</small>
          </article>

          <article className="stat">
            <span>Won revenue</span>
            <strong>₹{wonValue.toLocaleString('en-IN')}</strong>
            <small>Revenue from successful deals</small>
          </article>
        </section>

        <section className="panel">
          <div className="panel-heading">
            <div>
              <h2>Sales performance report</h2>
              <p>Lead distribution across all deal stages.</p>
            </div>
          </div>

          <div className="performance-chart">
            {stageCounts.map(item => (
              <div className="performance-row" key={item.stage}>
                <span>{item.stage}</span>

                <div className="performance-track">
                  <div
                    className={'performance-fill ' + item.stage.toLowerCase()}
                    style={{
                      width: `${item.count / maxStageCount * 100}%`
                    }}
                  />
                </div>

                <b>{item.count}</b>
              </div>
            ))}
          </div>
        </section>

        <section className="panel">
          <div className="panel-heading">
            <div>
              <h2>Deal stage summary</h2>
              <p>Detailed breakdown of your sales pipeline.</p>
            </div>
          </div>

          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>DEAL STAGE</th>
                  <th>NUMBER OF LEADS</th>
                  <th>TOTAL VALUE</th>
                </tr>
              </thead>

              <tbody>
                {stageCounts.map(item => (
                  <tr key={item.stage}>
                    <td>{item.stage}</td>
                    <td>{item.count}</td>
                    <td>
                      ₹{leads
                        .filter(l => l.stage === item.stage)
                        .reduce((sum, l) => sum + Number(l.value), 0)
                        .toLocaleString('en-IN')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </>}
      {selectedLead && <div className="modal-backdrop" onClick={() => setSelectedLead(null)}><section className="activity-modal" onClick={e => e.stopPropagation()}>
        <div className="modal-head"><div><h2>Activity log</h2><p>{selectedLead.name} · {selectedLead.company}</p></div><button className="close-btn" onClick={() => setSelectedLead(null)}>×</button></div>
        <form className="activity-form" onSubmit={addActivity}><select value={activityForm.type} onChange={e => setActivityForm({...activityForm, type:e.target.value})}><option>Email</option><option>Call</option><option>Meeting</option><option>Note</option></select>
          <textarea placeholder="Describe the email, call, meeting or note..." value={activityForm.note} onChange={e => setActivityForm({...activityForm, note:e.target.value})} required /><button className="primary">Add activity</button></form>
        <div className="activity-list">{(selectedLead.activities || []).length ? selectedLead.activities.map(a => <article className="activity-item" key={a.id}><div><b>{a.type}</b><small>{a.date}</small></div><p>{a.note}</p></article>) : <p className="empty">No activity recorded for this lead yet.</p>}</div>
      </section></div>}
      <footer>Pulse CRM · Frontend internship project · Demo data stored in this browser</footer>
    </main>
  </div>;
}
