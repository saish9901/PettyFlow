import { Skeleton } from 'boneyard-js/react';
export { Skeleton };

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
