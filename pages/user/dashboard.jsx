
import { motion } from 'framer-motion';
import Link from 'next/link';
import ProtectedRoute from '../../components/Auth/ProtectedRoute';
import Head from 'next/head';
import { useRouter } from 'next/router';

export default function UserDashboard() {
  const router = useRouter();

  // Tile data with animation variants
  const tiles = [
    {
      title: "Single Report",
      link: "/user/reports",
      color: "from-yellow-500 to-emerald-400",
      icon: (
        <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m2.25 0H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z" />
        </svg>
      )
    },
  ];

  // Animation variants
  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const item = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0, transition: { duration: 0.5 } }
  };

  // Logout function
  const handleLogout = () => {
    localStorage.removeItem('user');
    router.push('/');
  };

  return (
    <ProtectedRoute role="USER"> 
      <Head>
        <title>User Dashboard</title>
      </Head>
      
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-6 relative">
        {/* Logout Button - Top Right */}
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={handleLogout}
          className="absolute top-4 right-4 px-4 py-2 bg-red-500 text-white rounded-lg shadow-md hover:bg-red-600 transition-colors z-10"
        >
          Logout
        </motion.button>

        {/* Animated Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mb-10 text-center"
        >
          <h1 className="text-4xl font-bold text-gray-800 mb-2">User Dashboard</h1>
          <p className="text-lg text-gray-600">Manage your business operations</p>
        </motion.div>

        {/* Animated Tiles Grid */}
        <motion.div
          variants={container}
          initial="hidden"
          animate="show"
          className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-6xl mx-auto"
        >
          {tiles.map((tile, index) => (
            <motion.div key={index} variants={item}>
              <Link href={tile.link} passHref>
                <motion.div
                  whileHover={{ scale: 1.05, boxShadow: "0 10px 25px -5px rgba(0, 0, 0, 0.1)" }}
                  whileTap={{ scale: 0.98 }}
                  className={`bg-gradient-to-r ${tile.color} rounded-xl shadow-lg p-6 cursor-pointer h-full flex flex-col items-center justify-center text-white transition-all duration-300`}
                >
                  <motion.div 
                    animate={{ rotate: [0, 10, -10, 0] }}
                    transition={{ duration: 2, repeat: Infinity, repeatType: "reverse" }}
                  >
                    {tile.icon}
                  </motion.div>
                  <h2 className="text-2xl font-bold mt-4">{tile.title}</h2>
                  <motion.p 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.3 }}
                    className="mt-2 text-white/90"
                  >
                    Click to manage
                  </motion.p>
                </motion.div>
              </Link>
            </motion.div>
          ))}
        </motion.div>

      </div>
    </ProtectedRoute>
  );
}