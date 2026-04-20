import { Skeleton } from 'boneyard-js/react';
export { Skeleton };

// ─── Company Settings ─────────────────────────────────────────────────────────
export function SettingsSkeleton() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24, maxWidth: '42rem' }}>
      {/* 4 section cards */}
      {[2, 2, 2, 1].map((cols, i) => (
        <div key={i} className="card">
          <div style={{ marginBottom: 16, display: 'flex', flexDirection: 'column', gap: 6 }}>
            <Bone width="38%" height={15} />
            <Bone width="60%" height={11} />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 16 }}>
            {[...Array(cols)].map((_, j) => (
              <div key={j} style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <Bone width="55%" height={12} />
                <Bone width="100%" height={42} radius={8} />
              </div>
            ))}
          </div>
        </div>
      ))}
      {/* Save button */}
      <Bone width={140} height={40} radius={8} />
    </div>
  );
}

// ─── Employee Desktop Dashboard ───────────────────────────────────────────────
export function EmployeeDashboardSkeleton() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* 4 stat cards in 2-column grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 12 }}>
        {[...Array(4)].map((_, i) => (
          <div key={i} className="card" style={{ padding: '14px 18px', display: 'flex', alignItems: 'center', gap: 14 }}>
            <Bone width={40} height={40} radius={12} />
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 6 }}>
              <Bone width="55%" height={10} />
              <Bone width="70%" height={14} />
            </div>
          </div>
        ))}
      </div>
      {/* Payslip summary card */}
      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <Bone width="35%" height={16} />
          <Bone width={70} height={28} radius={6} />
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 10 }}>
          {[...Array(4)].map((_, i) => (
            <div key={i} style={{ padding: 12, borderRadius: 8, background: 'var(--bg-elevated)', border: '1px solid var(--border)', display: 'flex', flexDirection: 'column', gap: 8 }}>
              <Bone width="55%" height={10} />
              <Bone width="72%" height={16} />
            </div>
          ))}
        </div>
      </div>
      {/* Salary history */}
      <div className="card">
        <div style={{ marginBottom: 12 }}><Bone width="35%" height={16} /></div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {[...Array(3)].map((_, i) => (
            <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: 12, borderRadius: 8, background: 'var(--bg-elevated)', border: '1px solid var(--border)' }}>
              <Bone width="45%" height={13} />
              <Bone width="22%" height={13} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── Mobile Employee Dashboard ────────────────────────────────────────────────
export function MobileEmployeeSkeleton() {
  return (
    <div style={{ flex: 1, padding: '20px 16px', display: 'flex', flexDirection: 'column', gap: 16, overflowY: 'auto' }}>
      {/* Today's Status card */}
      <div className="card" style={{ padding: '18px 20px' }}>
        <div style={{ marginBottom: 12 }}><Bone width="36%" height={11} /></div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: 12, borderRadius: 12, background: 'var(--bg-elevated)', border: '1px solid var(--border)' }}>
          <Bone width={36} height={36} radius={8} />
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 6 }}>
            <Bone width="50%" height={14} />
            <Bone width="70%" height={11} />
          </div>
        </div>
      </div>
      {/* Mark Attendance 2x2 grid */}
      <div className="card" style={{ padding: '18px 20px' }}>
        <div style={{ marginBottom: 12 }}><Bone width="44%" height={11} /></div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
          {[...Array(4)].map((_, i) => (
            <div key={i} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10, padding: '18px 12px', borderRadius: 14, background: 'var(--bg-elevated)', border: '1px solid var(--border)' }}>
              <Bone width={36} height={36} radius={8} />
              <Bone width="60%" height={13} />
            </div>
          ))}
        </div>
      </div>
      {/* Salary Status card */}
      <div className="card" style={{ padding: '16px 20px' }}>
        <div style={{ marginBottom: 12 }}><Bone width="36%" height={11} /></div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <Bone width={40} height={40} radius={12} />
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 6 }}>
            <Bone width="45%" height={14} />
            <Bone width="66%" height={11} />
          </div>
        </div>
      </div>
    </div>
  );
}

/** Single shimmer block — the base unit of all skeletons */
function Bone({ width = '100%', height = 14, radius = 6 }) {
  return (
    <div
      className="sk-bone"
      style={{
        width: typeof width === 'number' ? `${width}px` : width,
        height: typeof height === 'number' ? `${height}px` : height,
        borderRadius: radius,
      }}
    />
  );
}

// ─── Stat Card ────────────────────────────────────────────────────────────────
function StatCardSkeleton() {
  return (
    <div className="card flex items-start gap-4">
      <Bone width={44} height={44} radius={12} />
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 8 }}>
        <Bone width="55%" height={12} />
        <Bone width="45%" height={24} />
        <Bone width="65%" height={10} />
      </div>
    </div>
  );
}

// ─── Dashboard ────────────────────────────────────────────────────────────────
export function DashboardSkeleton() {
  return (
    <div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
        {[...Array(4)].map((_, i) => <StatCardSkeleton key={i} />)}
      </div>
      <div className="card p-0">
        <div className="table-wrapper">
          <table>
            <tbody>
              {[...Array(4)].map((_, i) => (
                <tr key={i}>
                  {/* Avatar + name */}
                  <td style={{ padding: '14px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <Bone width={32} height={32} radius={16} />
                      <Bone width="55%" height={14} />
                    </div>
                  </td>
                  {['48%', '42%', '38%', '45%', '40%'].map((w, j) => (
                    <td key={j} style={{ padding: '14px' }}><Bone width={w} height={14} /></td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// ─── Employees ────────────────────────────────────────────────────────────────
export function EmployeesSkeleton() {
  const cols = ['48%', '55%', '42%', '38%', '45%', '30%'];
  return (
    <div className="card p-0">
      <div className="table-wrapper">
        <table>
          <tbody>
            {[...Array(5)].map((_, i) => (
              <tr key={i}>
                <td style={{ padding: '14px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <Bone width={32} height={32} radius={16} />
                    <Bone width="60%" height={14} />
                  </div>
                </td>
                {cols.map((w, j) => (
                  <td key={j} style={{ padding: '14px' }}><Bone width={w} height={14} /></td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ─── Payroll ─────────────────────────────────────────────────────────────────
export function PayrollSkeleton() {
  const cols = ['60%', '55%', '50%', '45%', '50%', '38%'];
  return (
    <div className="card p-0">
      <div className="table-wrapper">
        <table>
          <tbody>
            {[...Array(4)].map((_, i) => (
              <tr key={i}>
                <td style={{ padding: '14px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <Bone width={32} height={32} radius={16} />
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 6, flex: 1 }}>
                      <Bone width="65%" height={13} />
                      <Bone width="45%" height={10} />
                    </div>
                  </div>
                </td>
                {cols.map((w, j) => (
                  <td key={j} style={{ padding: '14px' }}><Bone width={w} height={14} /></td>
                ))}
                {/* action buttons */}
                <td style={{ padding: '14px' }}>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <Bone width={30} height={30} radius={6} />
                    <Bone width={30} height={30} radius={6} />
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ─── Attendance ───────────────────────────────────────────────────────────────
export function AttendanceSkeleton() {
  return (
    <div className="card p-0 overflow-hidden">
      <div style={{ overflowX: 'auto' }}>
        <table style={{ minWidth: 700 }}>
          <tbody>
            {[...Array(4)].map((_, i) => (
              <tr key={i}>
                {/* sticky name col */}
                <td
                  style={{
                    padding: '14px',
                    minWidth: 160,
                    position: 'sticky',
                    left: 0,
                    background: 'var(--bg-card)',
                    zIndex: 1,
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <Bone width={28} height={28} radius={14} />
                    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 6 }}>
                      <Bone width="70%" height={13} />
                      <Bone width="50%" height={10} />
                    </div>
                  </div>
                </td>
                {/* day cells */}
                {[...Array(14)].map((_, j) => (
                  <td key={j} style={{ padding: '6px 3px', textAlign: 'center' }}>
                    <Bone width={30} height={30} radius={4} />
                  </td>
                ))}
                {/* summary */}
                <td style={{ padding: '6px 14px', minWidth: 180 }}>
                  <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }}>
                    {[36, 32, 40, 34].map((w, k) => (
                      <Bone key={k} width={w} height={20} radius={4} />
                    ))}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
