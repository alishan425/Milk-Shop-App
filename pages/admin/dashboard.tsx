// import { motion } from 'framer-motion';
// import Link from 'next/link';
// import ProtectedRoute from '../../components//Auth/ProtectedRoute';
// import Head from 'next/head';


// export default function AdminDashboard() {
//   // Tile data with animation variants
//   const tiles = [
//     {
//       title: "Customers",
//       link: "/admin/customers",
//       color: "from-purple-500 to-pink-500",
//       icon: (
//         <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//           <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
//         </svg>
//       )
//     },
//     {
//       title: "Milk Price",
//       link: "/admin/milk-prices",
//       color: "from-red-500 to-teal-400",
//       icon: (
//         <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//           <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.25 18.75a60.07 60.07 0 0 1 15.797 2.101c.727.198 1.453-.342 1.453-1.096V18.75M3.75 4.5v.75A.75.75 0 0 1 3 6h-.75m0 0v-.375c0-.621.504-1.125 1.125-1.125H20.25M2.25 6v9m18-10.5v.75c0 .414.336.75.75.75h.75m-1.5-1.5h.375c.621 0 1.125.504 1.125 1.125v9.75c0 .621-.504 1.125-1.125 1.125h-.375m1.5-1.5H21a.75.75 0 0 0-.75.75v.75m0 0H3.75m0 0h-.375a1.125 1.125 0 0 1-1.125-1.125V15m1.5 1.5v-.75A.75.75 0 0 0 3 15h-.75M15 10.5a3 3 0 1 1-6 0 3 3 0 0 1 6 0Zm3 0h.008v.008H18V10.5Zm-12 0h.008v.008H6V10.5Z
// " />
//         </svg>
//       )
//     },
//     {
//       title: "Billing",
//       link: "/admin/billing",
//       color: "from-blue-500 to-teal-400",
//       icon: (
//         <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//           <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
//         </svg>
//       )
//     },
//     {
//       title: "Daily Attendance",
//       link: "/admin/MilkTrackingSystem",
//       color: "from-green-500 to-emerald-400",
//       icon: (
//         <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//           <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2
// M12 11h4
// M12 16h4
// M8 11h.01
// M8 16h.01" />
//         </svg>
//       )
//     },
//     {
//       title: "Single Report",
//       link: "/admin/reports",
//       color: "from-yellow-500 to-emerald-400",
//       icon: (
//         <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//           <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m2.25 0H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z
// " />
//         </svg>
//       )
//     },
//     {
//       title: "Batch Report",
//       link: "/admin/batch-report",
//       color: "from-indigo-500 to-rose-500",
//       icon: (
//         <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//           <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m2.25 0H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z
// " />
//         </svg>
//       )
//     }
//   ];

//   // Animation variants
//   const container = {
//     hidden: { opacity: 0 },
//     show: {
//       opacity: 1,
//       transition: {
//         staggerChildren: 0.1
//       }
//     }
//   };

//   const item = {
//     hidden: { opacity: 0, y: 20 },
//     show: { opacity: 1, y: 0, transition: { duration: 0.5 } }
//   };

//   return (
//    <ProtectedRoute role="ADMIN"> 
//       <Head>
//         <title>Admin Dashboard</title>
//       </Head>
      
//       <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-6">
//         {/* Animated Header */}
//         <motion.div
//           initial={{ opacity: 0, y: -20 }}
//           animate={{ opacity: 1, y: 0 }}
//           transition={{ duration: 0.5 }}
//           className="mb-10 text-center"
//         >
//           <h1 className="text-4xl font-bold text-gray-800 mb-2">Admin Dashboard</h1>
//           <p className="text-lg text-gray-600">Manage your business operations</p>
//         </motion.div>

//         {/* Animated Tiles Grid */}
//         <motion.div
//           variants={container}
//           initial="hidden"
//           animate="show"
//           className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-6xl mx-auto"
//         >
//           {tiles.map((tile, index) => (
//             <motion.div key={index} variants={item}>
//               <Link href={tile.link} passHref>
//                 <motion.div
//                   whileHover={{ scale: 1.05, boxShadow: "0 10px 25px -5px rgba(0, 0, 0, 0.1)" }}
//                   whileTap={{ scale: 0.98 }}
//                   className={`bg-gradient-to-r ${tile.color} rounded-xl shadow-lg p-6 cursor-pointer h-full flex flex-col items-center justify-center text-white transition-all duration-300`}
//                 >
//                   <motion.div 
//                     animate={{ rotate: [0, 10, -10, 0] }}
//                     transition={{ duration: 2, repeat: Infinity, repeatType: "reverse" }}
//                   >
//                     {tile.icon}
//                   </motion.div>
//                   <h2 className="text-2xl font-bold mt-4">{tile.title}</h2>
//                   <motion.p 
//                     initial={{ opacity: 0 }}
//                     animate={{ opacity: 1 }}
//                     transition={{ delay: 0.3 }}
//                     className="mt-2 text-white/90"
//                   >
//                     Click to manage
//                   </motion.p>
//                 </motion.div>
//               </Link>
//             </motion.div>
//           ))}
//         </motion.div>

//         {/* Additional animated elements */}
//         <motion.div
//           initial={{ opacity: 0 }}
//           animate={{ opacity: 1 }}
//           transition={{ delay: 0.8 }}
//           className="mt-16 max-w-6xl mx-auto bg-white rounded-xl shadow-md p-6"
//         >
//           <h2 className="text-xl font-semibold text-gray-800 mb-4">Quick Stats</h2>
//           <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
//             <motion.div 
//               whileHover={{ scale: 1.02 }}
//               className="bg-blue-50 p-4 rounded-lg border border-blue-100"
//             >
//               <h3 className="text-blue-800 font-medium">Total Customers</h3>
//               <p className="text-2xl font-bold text-blue-600">1,248</p>
//             </motion.div>
//             <motion.div 
//               whileHover={{ scale: 1.02 }}
//               className="bg-green-50 p-4 rounded-lg border border-green-100"
//             >
//               <h3 className="text-green-800 font-medium">Today's Revenue</h3>
//               <p className="text-2xl font-bold text-green-600">$8,742</p>
//             </motion.div>

//           </div>
//         </motion.div>
//       </div>
//     </ProtectedRoute>
//   );
// }



import { motion } from 'framer-motion';
import Link from 'next/link';
import ProtectedRoute from '../../components/Auth/ProtectedRoute';
import Head from 'next/head';
import { useRouter } from 'next/router';

export default function AdminDashboard() {
  const router = useRouter();

  // Tile data with animation variants
  const tiles = [
    {
      title: "Customers",
      link: "/admin/customers",
      color: "from-purple-500 to-pink-500",
      icon: (
        <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
        </svg>
      )
    },
    {
      title: "Milk Price",
      link: "/admin/milk-prices",
      color: "from-red-500 to-teal-400",
      icon: (
        <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.25 18.75a60.07 60.07 0 0 1 15.797 2.101c.727.198 1.453-.342 1.453-1.096V18.75M3.75 4.5v.75A.75.75 0 0 1 3 6h-.75m0 0v-.375c0-.621.504-1.125 1.125-1.125H20.25M2.25 6v9m18-10.5v.75c0 .414.336.75.75.75h.75m-1.5-1.5h.375c.621 0 1.125.504 1.125 1.125v9.75c0 .621-.504 1.125-1.125 1.125h-.375m1.5-1.5H21a.75.75 0 0 0-.75.75v.75m0 0H3.75m0 0h-.375a1.125 1.125 0 0 1-1.125-1.125V15m1.5 1.5v-.75A.75.75 0 0 0 3 15h-.75M15 10.5a3 3 0 1 1-6 0 3 3 0 0 1 6 0Zm3 0h.008v.008H18V10.5Zm-12 0h.008v.008H6V10.5Z" />
        </svg>
      )
    },
    {
      title: "Billing",
      link: "/admin/billing",
      color: "from-blue-500 to-teal-400",
      icon: (
        <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      )
    },
    {
      title: "Daily Attendance",
      link: "/admin/MilkTrackingSystem",
      color: "from-green-500 to-emerald-400",
      icon: (
        <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2 M12 11h4 M12 16h4 M8 11h.01 M8 16h.01" />
        </svg>
      )
    },
    {
      title: "Single Report",
      link: "/admin/reports",
      color: "from-yellow-500 to-emerald-400",
      icon: (
        <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m2.25 0H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z" />
        </svg>
      )
    },
    {
      title: "Batch Report",
      link: "/admin/batch-report",
      color: "from-indigo-500 to-rose-500",
      icon: (
        <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m2.25 0H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z" />
        </svg>
      )
    }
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
    <ProtectedRoute role="ADMIN"> 
      <Head>
        <title>Admin Dashboard</title>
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
          <h1 className="text-4xl font-bold text-gray-800 mb-2">Admin Dashboard</h1>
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