import React from 'react';
import Navbar from './Navbar';

function Layout({ children }) {
  return (
    <div className="app-layout">
      <Navbar />
      <main className="container-fluid py-4 px-4">
        {children}
      </main>
    </div>
  );
}

export default Layout;
