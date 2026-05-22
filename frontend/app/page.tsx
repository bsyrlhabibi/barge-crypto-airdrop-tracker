export default function Home() {
  return (
    <main className="min-h-screen bg-dark-900">
      <div className="container-custom py-20">
        <div className="text-center space-y-6 animate-fade-in">
          <h1 className="text-5xl font-bold text-gradient">
            BARGE Crypto Airdrop Tracker
          </h1>
          <p className="text-xl text-dark-300 max-w-2xl mx-auto">
            Professional dashboard untuk mengelola dan memonitor aktivitas farming airdrop crypto dengan automation agent, real-time notifications, dan analytics lengkap.
          </p>
          
          <div className="flex gap-4 justify-center pt-8">
            <button className="btn-primary">
              Get Started
            </button>
            <button className="btn-secondary">
              Learn More
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-16">
            <div className="card">
              <div className="text-3xl mb-2">🚀</div>
              <h3 className="text-lg font-semibold mb-2">Multi-Wallet Management</h3>
              <p className="text-dark-400">Kelola multiple wallets across berbagai blockchain networks</p>
            </div>
            
            <div className="card">
              <div className="text-3xl mb-2">📊</div>
              <h3 className="text-lg font-semibold mb-2">Real-time Analytics</h3>
              <p className="text-dark-400">Monitor performance dan progress dengan dashboard analytics lengkap</p>
            </div>
            
            <div className="card">
              <div className="text-3xl mb-2">⚙️</div>
              <h3 className="text-lg font-semibold mb-2">Automation Agent</h3>
              <p className="text-dark-400">Background workers untuk monitoring, notifications, dan task scheduling</p>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
