import React from 'react';

function StatsCard({ title, value, icon, color = 'primary', subtitle }) {
  return (
    <div className="col-md-3 col-sm-6 mb-4">
      <div className={`card border-0 shadow-sm stats-card stats-card-${color}`}>
        <div className="card-body">
          <div className="d-flex justify-content-between align-items-start">
            <div>
              <p className="text-muted mb-1 small text-uppercase">{title}</p>
              <h3 className="mb-0 fw-bold">{value}</h3>
              {subtitle && <small className="text-muted">{subtitle}</small>}
            </div>
            <span className="stats-icon">{icon}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default StatsCard;
