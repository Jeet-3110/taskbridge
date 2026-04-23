const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');

let mongoServer = null;

const connectDB = async () => {
  try {
    // Try connecting to local MongoDB first
    try {
      const conn = await mongoose.connect(process.env.MONGODB_URI, {
        serverSelectionTimeoutMS: 3000
      });
      console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
      
      // Seed if empty
      const User = require('../models/User');
      const count = await User.countDocuments();
      if (count === 0) {
        await seedDemoData();
      }
      return conn;
    } catch (localErr) {
      console.log('⚠️  Local MongoDB not available, starting in-memory server...');
    }

    // Fallback to in-memory MongoDB
    mongoServer = await MongoMemoryServer.create();
    const uri = mongoServer.getUri();
    const conn = await mongoose.connect(uri);
    console.log(`✅ In-Memory MongoDB Connected: ${conn.connection.host}`);
    console.log('📦 Data will be lost on server restart (demo mode)');

    await seedDemoData();
    return conn;
  } catch (error) {
    console.error(`❌ MongoDB Error: ${error.message}`);
    process.exit(1);
  }
};

const seedDemoData = async () => {
  const User = require('../models/User');
  const Service = require('../models/Service');
  const Booking = require('../models/Booking');
  const Review = require('../models/Review');
  const Payment = require('../models/Payment');

  const existingUsers = await User.countDocuments();
  if (existingUsers > 0) return;

  console.log('🌱 Seeding comprehensive Indian market data...');

  // Indian city coordinates for geo-distance calculations
  const CITY = {
    Mumbai:    { lat: 19.0760, lng: 72.8777 },
    Delhi:     { lat: 28.7041, lng: 77.1025 },
    Bangalore: { lat: 12.9716, lng: 77.5946 },
    Chennai:   { lat: 13.0827, lng: 80.2707 },
    Pune:      { lat: 18.5204, lng: 73.8567 },
    Hyderabad: { lat: 17.3850, lng: 78.4867 },
    Kolkata:   { lat: 22.5726, lng: 88.3639 },
    Ahmedabad: { lat: 23.0225, lng: 72.5714 },
    Surat:     { lat: 21.1702, lng: 72.8311 },
  };

  // ═══════════════════════════════════════════
  //  CUSTOMERS — across major Indian cities
  // ═══════════════════════════════════════════
  const customers = await User.create([
    { name: 'Rahul Sharma', email: 'rahul@demo.com', password: 'demo123', role: 'user', phone: '+91 98765 43210', location: { city: 'Mumbai', state: 'Maharashtra', pincode: '400001', ...CITY.Mumbai } },
    { name: 'Priya Patel', email: 'priya@demo.com', password: 'demo123', role: 'user', phone: '+91 87654 32109', location: { city: 'Delhi', state: 'Delhi', pincode: '110001', ...CITY.Delhi } },
    { name: 'Amit Singh', email: 'amit@demo.com', password: 'demo123', role: 'user', phone: '+91 76543 21098', location: { city: 'Bangalore', state: 'Karnataka', pincode: '560001', ...CITY.Bangalore } },
    { name: 'Sneha Iyer', email: 'sneha@demo.com', password: 'demo123', role: 'user', phone: '+91 99001 12233', location: { city: 'Chennai', state: 'Tamil Nadu', pincode: '600001', ...CITY.Chennai } },
    { name: 'Arun Verma', email: 'arun@demo.com', password: 'demo123', role: 'user', phone: '+91 88776 65544', location: { city: 'Pune', state: 'Maharashtra', pincode: '411001', ...CITY.Pune } },
    { name: 'Kavita Joshi', email: 'kavita@demo.com', password: 'demo123', role: 'user', phone: '+91 77889 00112', location: { city: 'Hyderabad', state: 'Telangana', pincode: '500001', ...CITY.Hyderabad } },
    { name: 'Ravi Prasad', email: 'ravi@demo.com', password: 'demo123', role: 'user', phone: '+91 66554 43322', location: { city: 'Kolkata', state: 'West Bengal', pincode: '700001', ...CITY.Kolkata } },
    { name: 'Hardik Joshi', email: 'hardik@demo.com', password: 'demo123', role: 'user', phone: '+91 99001 22334', location: { city: 'Ahmedabad', state: 'Gujarat', pincode: '380001', ...CITY.Ahmedabad } },
  ]);

  // ═══════════════════════════════════════════
  //  PROVIDERS — skilled workers across India
  // ═══════════════════════════════════════════
  const providers = await User.create([
    // --- ELECTRICIANS ---
    {
      name: 'Rajesh Kumar',
      email: 'rajesh@demo.com',
      password: 'demo123',
      role: 'provider',
      phone: '+91 99887 76655',
      location: { city: 'Mumbai', state: 'Maharashtra', pincode: '400002', ...CITY.Mumbai },
      skills: ['Wiring', 'Fan Installation', 'MCB Repair', 'Switchboard', 'LED Lighting', 'Inverter Setup'],
      bio: 'ITI-certified electrician with 12+ years of experience in residential & commercial wiring. Served 2,000+ homes across Mumbai. Expert in smart home electrical solutions, inverter/UPS installation, and complete rewiring. All work comes with a 1-year warranty.',
      avgRating: 4.7, totalReviews: 48, isVerified: true
    },
    {
      name: 'Dinesh Thakur',
      email: 'dinesh@demo.com',
      password: 'demo123',
      role: 'provider',
      phone: '+91 98234 56789',
      location: { city: 'Delhi', state: 'Delhi', pincode: '110002', ...CITY.Delhi },
      skills: ['Home Automation', 'CCTV Wiring', 'Electrical Panel', 'Short Circuit Repair', 'Earthing'],
      bio: 'Licensed electrician specializing in home automation and security systems. Former Delhi Metro electrical team member. Expert at diagnosing complex electrical faults and power-saving solutions.',
      avgRating: 4.6, totalReviews: 35, isVerified: true
    },
    // --- PLUMBERS ---
    {
      name: 'Suresh Yadav',
      email: 'suresh@demo.com',
      password: 'demo123',
      role: 'provider',
      phone: '+91 88776 65544',
      location: { city: 'Mumbai', state: 'Maharashtra', pincode: '400003', ...CITY.Mumbai },
      skills: ['Pipe Fitting', 'Leak Repair', 'Bathroom Fitting', 'Water Tank', 'RO Installation', 'Geyser Repair'],
      bio: 'Professional plumber with 8 years of experience. Specialized in Jaquar, Kohler, and Hindware fittings. Emergency leak repair within 2 hours. Serving Andheri, Bandra, Juhu, and Goregaon areas.',
      avgRating: 4.5, totalReviews: 39, isVerified: true
    },
    {
      name: 'Manoj Pillai',
      email: 'manojp@demo.com',
      password: 'demo123',
      role: 'provider',
      phone: '+91 94567 89012',
      location: { city: 'Chennai', state: 'Tamil Nadu', pincode: '600002', ...CITY.Chennai },
      skills: ['Pipeline Repair', 'Motor Pump', 'Overhead Tank', 'Sump Cleaning', 'Drainage'],
      bio: 'Experienced plumber based in Chennai with expertise in bore well motor maintenance, overhead tank cleaning, and monsoon waterproofing. Quick response time and affordable rates.',
      avgRating: 4.3, totalReviews: 22, isVerified: true
    },
    // --- TUTORS ---
    {
      name: 'Anita Desai',
      email: 'anita@demo.com',
      password: 'demo123',
      role: 'provider',
      phone: '+91 77665 54433',
      location: { city: 'Delhi', state: 'Delhi', pincode: '110003', ...CITY.Delhi },
      skills: ['Mathematics', 'Science', 'English', 'Computer Science', 'JEE Prep', 'NEET Prep'],
      bio: 'M.Sc. Gold Medalist from Delhi University. 6+ years of teaching experience with a 95% student success rate. Specialized in IIT-JEE and NEET foundation courses. CBSE & ICSE board expert. Online and offline classes available.',
      avgRating: 4.9, totalReviews: 67, isVerified: true
    },
    {
      name: 'Mohammed Farhan',
      email: 'farhan@demo.com',
      password: 'demo123',
      role: 'provider',
      phone: '+91 93456 78901',
      location: { city: 'Hyderabad', state: 'Telangana', pincode: '500002', ...CITY.Hyderabad },
      skills: ['Python', 'Java', 'Web Development', 'Data Science', 'Machine Learning'],
      bio: 'Software engineer from IIIT Hyderabad turned full-time educator. Teaching programming and data science to 100+ students. Industry-relevant curriculum with hands-on projects. Students placed at TCS, Infosys, Wipro, and startups.',
      avgRating: 4.8, totalReviews: 44, isVerified: true
    },
    // --- CLEANERS ---
    {
      name: 'Vikram Mehta',
      email: 'vikram@demo.com',
      password: 'demo123',
      role: 'provider',
      phone: '+91 66554 43322',
      location: { city: 'Bangalore', state: 'Karnataka', pincode: '560002', ...CITY.Bangalore },
      skills: ['Deep Cleaning', 'Sofa Cleaning', 'Kitchen Cleaning', 'Bathroom Cleaning', 'Pest Control', 'Move-in Cleaning'],
      bio: 'Professional cleaning agency with a team of 15 trained staff. ISO-certified cleaning products. Served 5,000+ homes in Bangalore. Specialized in post-construction cleanup, move-in/move-out cleaning, and office sanitization.',
      avgRating: 4.4, totalReviews: 53, isVerified: true
    },
    {
      name: 'Nalini Krishnan',
      email: 'nalini@demo.com',
      password: 'demo123',
      role: 'provider',
      phone: '+91 99876 54321',
      location: { city: 'Pune', state: 'Maharashtra', pincode: '411002', ...CITY.Pune },
      skills: ['Home Cleaning', 'Office Cleaning', 'Carpet Shampooing', 'Window Cleaning', 'Sanitization'],
      bio: 'Eco-friendly cleaning services using organic products. Safe for kids and pets. Regular maid service, deep cleaning, and party cleanup available across Pune. Flexible scheduling.',
      avgRating: 4.6, totalReviews: 28, isVerified: true
    },
    // --- BEAUTY & SALON ---
    {
      name: 'Deepa Nair',
      email: 'deepa@demo.com',
      password: 'demo123',
      role: 'provider',
      phone: '+91 55443 32211',
      location: { city: 'Mumbai', state: 'Maharashtra', pincode: '400004', ...CITY.Mumbai },
      skills: ['Bridal Makeup', 'Party Makeup', 'Facial', 'Hair Styling', 'Mehndi', 'Nail Art'],
      bio: 'Celebrity makeup artist with 10 years of experience. Trained at Lakme Academy. Worked on 500+ weddings including destination events. Premium brands used: MAC, Huda Beauty, Charlotte Tilbury.',
      avgRating: 4.8, totalReviews: 72, isVerified: true
    },
    {
      name: 'Simran Kaur',
      email: 'simran@demo.com',
      password: 'demo123',
      role: 'provider',
      phone: '+91 98123 45678',
      location: { city: 'Delhi', state: 'Delhi', pincode: '110004', ...CITY.Delhi },
      skills: ['Hair Spa', 'Keratin Treatment', 'Hair Coloring', 'Threading', 'Waxing', 'Cleanup'],
      bio: 'Professional beautician offering premium salon services at home. VLCC certified. Specializing in hair treatments, bridal packages, and skin care. Serving South Delhi and Gurgaon.',
      avgRating: 4.7, totalReviews: 38, isVerified: true
    },
    // --- AC REPAIR ---
    {
      name: 'Manoj Tiwari',
      email: 'manoj@demo.com',
      password: 'demo123',
      role: 'provider',
      phone: '+91 44332 21100',
      location: { city: 'Delhi', state: 'Delhi', pincode: '110005', ...CITY.Delhi },
      skills: ['AC Repair', 'AC Installation', 'Gas Refilling', 'AC Servicing', 'Compressor Repair', 'Deep Cleaning'],
      bio: 'AC repair specialist with 10 years experience. Factory trained for Samsung, LG, Daikin, Voltas, Blue Star, and Hitachi. Same-day service. 90-day warranty on all repairs. AMC packages available.',
      avgRating: 4.5, totalReviews: 41, isVerified: true
    },
    // --- PAINTERS ---
    {
      name: 'Kiran Reddy',
      email: 'kiran@demo.com',
      password: 'demo123',
      role: 'provider',
      phone: '+91 33221 10099',
      location: { city: 'Bangalore', state: 'Karnataka', pincode: '560003', ...CITY.Bangalore },
      skills: ['Interior Painting', 'Exterior Painting', 'Texture Work', 'Waterproofing', 'POP Work', 'Wall Design'],
      bio: 'Professional painting contractor with a team of 20 painters. Asian Paints and Berger authorized applicator. Free color consultation with the Colour Spectra tool. Completed 800+ residential projects.',
      avgRating: 4.6, totalReviews: 33, isVerified: true
    },
    // --- MECHANICS ---
    {
      name: 'Sanjay Gupta',
      email: 'sanjay@demo.com',
      password: 'demo123',
      role: 'provider',
      phone: '+91 22110 09988',
      location: { city: 'Mumbai', state: 'Maharashtra', pincode: '400005', ...CITY.Mumbai },
      skills: ['Car Service', 'Bike Repair', 'Engine Tuning', 'Denting Painting', 'Oil Change', 'Battery Replacement'],
      bio: 'Experienced automobile mechanic. Maruti Suzuki trained. Doorstep vehicle repair for all brands — Honda, Hyundai, Tata, Maruti, Toyota. Genuine spare parts. Roadside assistance available 24/7.',
      avgRating: 4.3, totalReviews: 25, isVerified: true
    },
    {
      name: 'Pappu Khan',
      email: 'pappu@demo.com',
      password: 'demo123',
      role: 'provider',
      phone: '+91 91234 56700',
      location: { city: 'Kolkata', state: 'West Bengal', pincode: '700002', ...CITY.Kolkata },
      skills: ['Bike Service', 'Scooter Repair', 'Electric Vehicle', 'Puncture Repair', 'Modification'],
      bio: 'Two-wheeler specialist with 15 years experience. Expert in Royal Enfield, Honda, TVS, and Bajaj. Now also servicing electric scooters (Ola, Ather, TVS iQube). Workshop in Gariahat with pickup/drop.',
      avgRating: 4.4, totalReviews: 19, isVerified: true
    },
    // --- CARPENTERS ---
    {
      name: 'Ramu Vishwakarma',
      email: 'ramu@demo.com',
      password: 'demo123',
      role: 'provider',
      phone: '+91 97654 32100',
      location: { city: 'Pune', state: 'Maharashtra', pincode: '411003', ...CITY.Pune },
      skills: ['Furniture Making', 'Kitchen Cabinet', 'Wardrobe', 'Door Frame', 'Bed Design', 'Wood Polish'],
      bio: '3rd generation carpenter with 20+ years experience. Custom furniture using teak, sheesham, and plywood. Modular kitchen specialist. Factory-finished quality at carpenter prices. Free home visit for measurement.',
      avgRating: 4.7, totalReviews: 36, isVerified: true
    },
    // --- COOKS ---
    {
      name: 'Laxmi Devi',
      email: 'laxmi@demo.com',
      password: 'demo123',
      role: 'provider',
      phone: '+91 88990 01122',
      location: { city: 'Mumbai', state: 'Maharashtra', pincode: '400006', ...CITY.Mumbai },
      skills: ['North Indian', 'South Indian', 'Maharashtrian', 'Party Catering', 'Tiffin Service', 'Diet Food'],
      bio: 'Professional home cook with 15 years experience. Specializing in healthy home-style cooking — North Indian, Maharashtrian, Gujarati, and South Indian cuisine. Tiffin service for offices. Party orders for 10-200 people.',
      avgRating: 4.8, totalReviews: 55, isVerified: true
    },
    // --- FITNESS ---
    {
      name: 'Arjun Kapoor',
      email: 'arjunk@demo.com',
      password: 'demo123',
      role: 'provider',
      phone: '+91 77001 22334',
      location: { city: 'Bangalore', state: 'Karnataka', pincode: '560004', ...CITY.Bangalore },
      skills: ['Yoga', 'Weight Training', 'CrossFit', 'Zumba', 'Nutrition', 'Rehab Fitness'],
      bio: 'Certified personal trainer (ACE & ISSA). Former national-level athlete. Specializing in weight loss, muscle building, and yoga. Home and online training sessions. Diet plan included. 200+ body transformations.',
      avgRating: 4.7, totalReviews: 31, isVerified: true
    },
    // --- PEST CONTROL ---
    {
      name: 'Ganesh Shetty',
      email: 'ganesh@demo.com',
      password: 'demo123',
      role: 'provider',
      phone: '+91 95678 12345',
      location: { city: 'Hyderabad', state: 'Telangana', pincode: '500003', ...CITY.Hyderabad },
      skills: ['Cockroach Control', 'Termite Treatment', 'Bed Bug Removal', 'Mosquito Control', 'Rat Control', 'Wood Borer'],
      bio: 'Licensed pest control operator with NPMA certification. Odorless and child-safe chemicals. Annual maintenance contracts available. 100% money-back guarantee if pests return within warranty period.',
      avgRating: 4.5, totalReviews: 29, isVerified: true
    },
    // --- GARDENER ---
    {
      name: 'Ramesh Mali',
      email: 'ramesh@demo.com',
      password: 'demo123',
      role: 'provider',
      phone: '+91 86543 21098',
      location: { city: 'Chennai', state: 'Tamil Nadu', pincode: '600003', ...CITY.Chennai },
      skills: ['Garden Design', 'Lawn Maintenance', 'Terrace Garden', 'Plant Care', 'Landscaping', 'Drip Irrigation'],
      bio: 'Professional gardener and landscape designer. Specialist in terrace gardens, vertical gardens, and low-maintenance xeriscaping. Monthly maintenance plans starting ₹2,000. Organic kitchen garden setup available.',
      avgRating: 4.4, totalReviews: 17, isVerified: true
    },
    // --- APPLIANCE REPAIR ---
    {
      name: 'Ashok Prasad',
      email: 'ashok@demo.com',
      password: 'demo123',
      role: 'provider',
      phone: '+91 92345 67890',
      location: { city: 'Kolkata', state: 'West Bengal', pincode: '700003', ...CITY.Kolkata },
      skills: ['Washing Machine', 'Refrigerator', 'Microwave', 'Dishwasher', 'Chimney', 'Water Purifier'],
      bio: 'Multi-brand home appliance repair expert. Samsung, LG, Whirlpool, Bosch, IFB authorized service. 15 years experience. Genuine spare parts with warranty. Same-day repair in most cases.',
      avgRating: 4.3, totalReviews: 21, isVerified: true
    },
    // --- DRIVER ---
    {
      name: 'Sunil Chauhan',
      email: 'sunil@demo.com',
      password: 'demo123',
      role: 'provider',
      phone: '+91 99112 23344',
      location: { city: 'Delhi', state: 'Delhi', pincode: '110006', ...CITY.Delhi },
      skills: ['Personal Driver', 'Outstation', 'Airport Transfer', 'Wedding Car', 'Corporate', 'Night Shift'],
      bio: 'Professional driver with valid commercial license. 12 years of accident-free driving. Experienced in luxury cars — BMW, Mercedes, Audi. Available for daily, outstation, and airport transfers. Pan-India travel.',
      avgRating: 4.6, totalReviews: 34, isVerified: true
    },
    // --- GUJARAT PROVIDERS ---
    {
      name: 'Jayesh Patel',
      email: 'jayesh@demo.com',
      password: 'demo123',
      role: 'provider',
      phone: '+91 97265 43210',
      location: { city: 'Ahmedabad', state: 'Gujarat', pincode: '380015', ...CITY.Ahmedabad },
      skills: ['Wiring', 'Fan Installation', 'MCB Repair', 'LED Lighting', 'Inverter Setup', 'Smart Switch'],
      bio: 'ITI-certified electrician based in Ahmedabad with 10+ years experience. Serving Satellite, Vastrapur, Prahladnagar, Bopal, and SG Highway areas. Expert in residential wiring, smart home switches, and solar panel installation.',
      avgRating: 4.6, totalReviews: 38, isVerified: true
    },
    {
      name: 'Bhavesh Shah',
      email: 'bhavesh@demo.com',
      password: 'demo123',
      role: 'provider',
      phone: '+91 94268 12345',
      location: { city: 'Ahmedabad', state: 'Gujarat', pincode: '380009', ...CITY.Ahmedabad },
      skills: ['Pipe Fitting', 'Leak Repair', 'Bathroom Fitting', 'RO Installation', 'Geyser Repair', 'Borewell'],
      bio: 'Professional plumber with 12 years experience in Ahmedabad. Expert in Jaquar and Cera fittings. Serving Maninagar, Navrangpura, Ellis Bridge, Bodakdev. Emergency leak repair within 1 hour. All work guaranteed.',
      avgRating: 4.5, totalReviews: 28, isVerified: true
    },
    {
      name: 'Nisha Ben',
      email: 'nisha@demo.com',
      password: 'demo123',
      role: 'provider',
      phone: '+91 89801 23456',
      location: { city: 'Ahmedabad', state: 'Gujarat', pincode: '380054', ...CITY.Ahmedabad },
      skills: ['Deep Cleaning', 'Kitchen Cleaning', 'Bathroom Cleaning', 'Sofa Cleaning', 'Pest Control'],
      bio: 'Professional home cleaning service in Ahmedabad. Deep cleaning, kitchen chimney cleaning, bathroom sanitization, and sofa/carpet shampooing. Eco-friendly chemicals. Serving all areas of Ahmedabad. Same-day booking available.',
      avgRating: 4.7, totalReviews: 42, isVerified: true
    },
    {
      name: 'Meena Ben Raval',
      email: 'meena@demo.com',
      password: 'demo123',
      role: 'provider',
      phone: '+91 97128 45678',
      location: { city: 'Ahmedabad', state: 'Gujarat', pincode: '380007', ...CITY.Ahmedabad },
      skills: ['Gujarati', 'Rajasthani', 'Jain Food', 'Party Catering', 'Tiffin Service', 'Diet Food'],
      bio: 'Experienced home cook specializing in authentic Gujarati and Jain cuisine. Thali service, tiffin for offices, party orders for 10-500 people. Pure vegetarian kitchen. Famous for undhiyu, dhokla, fafda, and traditional Gujarati thali.',
      avgRating: 4.9, totalReviews: 60, isVerified: true
    },
    {
      name: 'Prakash Suthar',
      email: 'prakash@demo.com',
      password: 'demo123',
      role: 'provider',
      phone: '+91 81283 67890',
      location: { city: 'Ahmedabad', state: 'Gujarat', pincode: '380013', ...CITY.Ahmedabad },
      skills: ['Furniture Making', 'Kitchen Cabinet', 'Wardrobe', 'Door Frame', 'Wood Polish', 'Modular Kitchen'],
      bio: 'Master carpenter based in Ahmedabad. 18 years experience in custom furniture, modular kitchens, and wardrobes. Using teak, sheesham, and premium plywood. Free home visit and 3D design. Serving all Ahmedabad areas.',
      avgRating: 4.6, totalReviews: 32, isVerified: true
    },
  ]);

  // ═══════════════════════════════════════════
  //  SERVICES — realistic Indian market pricing
  // ═══════════════════════════════════════════
  const services = await Service.create([
    // ELECTRICIAN SERVICES
    { provider: providers[0]._id, title: 'Complete Home Wiring & Electrical Setup', description: 'Full home electrical wiring for 1BHK/2BHK/3BHK. Includes switchboard installation, MCB/RCCB panel setup, concealed wiring, fan points, light points, and AC points. ISI-certified Havells/Polycab wires used. 1-year workmanship warranty. Free site inspection.', category: 'Electrician', price: 1500, priceUnit: 'per_visit', location: { city: 'Mumbai', state: 'Maharashtra', ...CITY.Mumbai }, avgRating: 4.7, totalReviews: 20, tags: ['wiring', 'electrical', 'home', 'havells'] },
    { provider: providers[0]._id, title: 'Ceiling Fan & Exhaust Fan Installation', description: 'Expert installation of ceiling fans (normal & BLDC energy-saving), exhaust fans, and decorative fans. Brands: Crompton, Havells, Orient, Atomberg. Includes proper anchor bolt mounting and wiring. Old fan removal included.', category: 'Electrician', price: 350, priceUnit: 'per_visit', location: { city: 'Mumbai', state: 'Maharashtra', ...CITY.Mumbai }, avgRating: 4.8, totalReviews: 12, tags: ['fan', 'installation'] },
    { provider: providers[0]._id, title: 'Inverter & UPS Installation + Battery Setup', description: 'Complete inverter and UPS setup for home and small office. Luminous, Microtek, Su-Kam, and Exide systems. Battery installation, earthing, and changeover switch. Load calculation and recommendation included.', category: 'Electrician', price: 800, priceUnit: 'per_visit', location: { city: 'Mumbai', state: 'Maharashtra', ...CITY.Mumbai }, avgRating: 4.6, totalReviews: 8, tags: ['inverter', 'ups', 'battery'] },
    { provider: providers[1]._id, title: 'Smart Home Automation & CCTV Installation', description: 'Transform your home with WiFi-controlled lights, smart switches, video doorbell, and CCTV camera setup. Brands: Hikvision, CP Plus, Syska Smart. Alexa/Google Home integration. Complete setup with mobile app training.', category: 'Electrician', price: 2500, priceUnit: 'per_visit', location: { city: 'Delhi', state: 'Delhi', ...CITY.Delhi }, avgRating: 4.7, totalReviews: 15, tags: ['smart home', 'cctv', 'automation'] },
    { provider: providers[1]._id, title: 'Electrical Fault Finding & Short Circuit Repair', description: 'Expert troubleshooting for power failures, tripping MCBs, flickering lights, sparking sockets, and burning smell from wiring. Emergency same-day service. Proper earthing and safety audit included.', category: 'Electrician', price: 500, priceUnit: 'per_visit', location: { city: 'Delhi', state: 'Delhi', ...CITY.Delhi }, avgRating: 4.5, totalReviews: 18, tags: ['fault', 'repair', 'emergency'] },

    // PLUMBER SERVICES
    { provider: providers[2]._id, title: 'Bathroom Plumbing & Leak Repair', description: 'Complete bathroom plumbing — faucet installation, shower fitting, commode repair, basin plumbing, and pipeline leak fixing. Jaquar, Kohler, Hindware, Parryware fittings. Emergency water leak repair within 2 hours.', category: 'Plumber', price: 500, priceUnit: 'per_visit', location: { city: 'Mumbai', state: 'Maharashtra', ...CITY.Mumbai }, avgRating: 4.5, totalReviews: 24, tags: ['plumbing', 'bathroom', 'leak'] },
    { provider: providers[2]._id, title: 'Kitchen Sink & Drainage Cleaning', description: 'Professional kitchen sink installation, drain pipe unclogging, and pipeline repair. Garbage disposal unit setup. High-pressure jet cleaning for blocked drains. Also covers washing machine and dishwasher water connection.', category: 'Plumber', price: 400, priceUnit: 'per_visit', location: { city: 'Mumbai', state: 'Maharashtra', ...CITY.Mumbai }, avgRating: 4.4, totalReviews: 11, tags: ['kitchen', 'drainage', 'sink'] },
    { provider: providers[2]._id, title: 'Water Tank Cleaning & Waterproofing', description: 'Overhead & underground tank cleaning with anti-bacterial treatment. Water purifier (RO/UV) installation & AMC. Terrace waterproofing to prevent seepage during monsoon. Sump motor repair and installation.', category: 'Plumber', price: 1200, priceUnit: 'per_job', location: { city: 'Mumbai', state: 'Maharashtra', ...CITY.Mumbai }, avgRating: 4.3, totalReviews: 9, tags: ['water tank', 'waterproofing'] },
    { provider: providers[3]._id, title: 'Motor Pump & Bore Well Service', description: 'Submersible pump installation, motor rewinding, bore well cleaning, and pressure booster pump setup. All brands — CRI, Kirloskar, Texmo. Pipeline from bore well to overhead tank. AMC available.', category: 'Plumber', price: 1500, priceUnit: 'per_visit', location: { city: 'Chennai', state: 'Tamil Nadu', ...CITY.Chennai }, avgRating: 4.3, totalReviews: 14, tags: ['motor', 'bore well', 'pump'] },

    // TUTOR SERVICES
    { provider: providers[4]._id, title: 'IIT-JEE & NEET Foundation Course (Class 9-12)', description: 'Comprehensive coaching for IIT-JEE and NEET entrance exams. Physics, Chemistry, Mathematics/Biology. Topic-wise practice tests, previous year paper solving, and doubt clearing sessions. Weekend batches available. Proven results — 15+ students in IITs.', category: 'Tutor', price: 800, priceUnit: 'per_hour', location: { city: 'Delhi', state: 'Delhi', ...CITY.Delhi }, avgRating: 4.9, totalReviews: 30, tags: ['jee', 'neet', 'coaching', 'entrance exam'] },
    { provider: providers[4]._id, title: 'CBSE/ICSE Board Exam Preparation (Class 6-12)', description: 'Personalized home tutoring for CBSE and ICSE board students. All subjects — Math, Science, English, Social Studies, Hindi. Regular chapter tests, worksheets, and performance tracking. Parent progress report every month.', category: 'Tutor', price: 600, priceUnit: 'per_hour', location: { city: 'Delhi', state: 'Delhi', ...CITY.Delhi }, avgRating: 4.9, totalReviews: 25, tags: ['cbse', 'icse', 'board exam', 'school'] },
    { provider: providers[5]._id, title: 'Full Stack Web Development Course', description: 'Learn HTML, CSS, JavaScript, React, Node.js, and MongoDB from scratch. Industry-level projects included — build an e-commerce site, social media app, and portfolio. Job interview preparation and LinkedIn profile review. 3-month intensive program.', category: 'Tutor', price: 1000, priceUnit: 'per_hour', location: { city: 'Hyderabad', state: 'Telangana', ...CITY.Hyderabad }, avgRating: 4.8, totalReviews: 18, tags: ['coding', 'web development', 'programming'] },
    { provider: providers[5]._id, title: 'Python & Data Science with Machine Learning', description: 'Complete Python programming course followed by Pandas, NumPy, Matplotlib, Scikit-learn, and TensorFlow. Real-world projects: stock prediction, recommendation system, sentiment analysis. Certificate provided. Ideal for career changers.', category: 'Tutor', price: 1200, priceUnit: 'per_hour', location: { city: 'Hyderabad', state: 'Telangana', ...CITY.Hyderabad }, avgRating: 4.7, totalReviews: 12, tags: ['python', 'data science', 'machine learning', 'ai'] },

    // CLEANER SERVICES
    { provider: providers[6]._id, title: 'Premium Full-Home Deep Cleaning', description: 'Thorough deep cleaning for 1BHK/2BHK/3BHK — all rooms, kitchen, bathrooms, balconies. Includes scrubbing, mopping, dusting, cobweb removal, fan cleaning, window glass cleaning, and floor polishing. Eco-friendly products. 4-6 hours service by 2-3 trained staff.', category: 'Cleaner', price: 3500, priceUnit: 'per_visit', location: { city: 'Bangalore', state: 'Karnataka', ...CITY.Bangalore }, avgRating: 4.5, totalReviews: 28, tags: ['deep cleaning', 'home', 'sanitization'] },
    { provider: providers[6]._id, title: 'Sofa, Carpet & Mattress Deep Cleaning', description: 'Professional steam cleaning and shampooing for sofas, carpets, curtains, and mattresses. Removes tough stains, allergens, dust mites, and odors. Fabric-specific treatment. Dry in 4-6 hours. Per-item pricing available.', category: 'Cleaner', price: 1800, priceUnit: 'per_job', location: { city: 'Bangalore', state: 'Karnataka', ...CITY.Bangalore }, avgRating: 4.4, totalReviews: 15, tags: ['sofa', 'carpet', 'upholstery'] },
    { provider: providers[7]._id, title: 'Office & Commercial Space Cleaning', description: 'Daily, weekly, or monthly office cleaning service. Includes desk cleaning, floor mopping, dustbin management, washroom sanitization, and pantry cleaning. Trained and verified staff. Night shift cleaning available.', category: 'Cleaner', price: 5000, priceUnit: 'per_visit', location: { city: 'Pune', state: 'Maharashtra', ...CITY.Pune }, avgRating: 4.6, totalReviews: 10, tags: ['office', 'commercial', 'corporate'] },
    { provider: providers[7]._id, title: 'Post-Construction & Move-in Cleaning', description: 'Heavy-duty cleaning after renovation or construction. Removal of cement, paint spots, adhesives, and construction dust. Complete sanitization before moving in. Also covers move-out cleaning for security deposit recovery.', category: 'Cleaner', price: 4000, priceUnit: 'per_job', location: { city: 'Pune', state: 'Maharashtra', ...CITY.Pune }, avgRating: 4.5, totalReviews: 7, tags: ['construction', 'move-in', 'renovation'] },

    // BEAUTY & SALON
    { provider: providers[8]._id, title: 'Bridal Makeup & Complete Styling Package', description: 'HD/Airbrush bridal makeup with premium MAC, Huda Beauty products. Includes hairstyling, draping assistance, jewellery setting, and touch-ups through reception. Pre-bridal facial and skin prep included. Destination weddings accepted with travel.', category: 'Beauty & Salon', price: 25000, priceUnit: 'per_job', location: { city: 'Mumbai', state: 'Maharashtra', ...CITY.Mumbai }, avgRating: 4.9, totalReviews: 35, tags: ['bridal', 'makeup', 'wedding', 'styling'] },
    { provider: providers[8]._id, title: 'Party Makeup & Hairstyling', description: 'Glam makeup for parties, sangeet, mehndi, cocktail, and ring ceremony. Trendy hairstyling — curls, braids, buns, open hair. Lashes and nail art add-on available. Quick 90-minute service at your doorstep.', category: 'Beauty & Salon', price: 3500, priceUnit: 'per_visit', location: { city: 'Mumbai', state: 'Maharashtra', ...CITY.Mumbai }, avgRating: 4.8, totalReviews: 20, tags: ['party', 'makeup', 'hairstyle'] },
    { provider: providers[9]._id, title: 'Complete Salon Service at Home', description: 'Full salon experience at your doorstep — facial (gold/diamond/charcoal), threading, waxing (full body), manicure, pedicure, head massage, and blow-dry. Premium VLCC and Lotus products. Hygiene kit for each client.', category: 'Beauty & Salon', price: 2500, priceUnit: 'per_visit', location: { city: 'Delhi', state: 'Delhi', ...CITY.Delhi }, avgRating: 4.7, totalReviews: 22, tags: ['salon', 'facial', 'waxing', 'home service'] },
    { provider: providers[9]._id, title: 'Keratin Hair Treatment & Hair Spa', description: 'Professional keratin straightening treatment for frizz-free, silky hair lasting 3-6 months. Also offering deep conditioning hair spa, protein treatment, and scalp therapy. L\'Oreal and Schwarzkopf professional products.', category: 'Beauty & Salon', price: 4500, priceUnit: 'per_job', location: { city: 'Delhi', state: 'Delhi', ...CITY.Delhi }, avgRating: 4.6, totalReviews: 11, tags: ['keratin', 'hair spa', 'treatment'] },

    // AC REPAIR
    { provider: providers[10]._id, title: 'AC Repair & Gas Refilling', description: 'Expert AC repair for split & window ACs. Covers gas refilling (R22/R32/R410A), compressor repair, PCB replacement, fan motor, capacitor, and thermostat issues. All brands — Samsung, LG, Daikin, Voltas, Blue Star, Hitachi. 90-day warranty.', category: 'AC Repair', price: 700, priceUnit: 'per_visit', location: { city: 'Delhi', state: 'Delhi', ...CITY.Delhi }, avgRating: 4.5, totalReviews: 26, tags: ['ac repair', 'gas refill', 'compressor'] },
    { provider: providers[10]._id, title: 'AC Deep Cleaning & Annual Service', description: 'Comprehensive AC deep cleaning — jet wash of indoor/outdoor unit, filter cleaning, coil cleaning, drain pipe flush, and anti-bacterial treatment. Improves cooling by 30% and saves electricity. AMC plans available.', category: 'AC Repair', price: 500, priceUnit: 'per_visit', location: { city: 'Delhi', state: 'Delhi', ...CITY.Delhi }, avgRating: 4.6, totalReviews: 18, tags: ['ac clean', 'service', 'maintenance'] },
    { provider: providers[10]._id, title: 'Split AC Installation & Relocation', description: 'Professional split AC installation with copper piping (up to 10ft), proper drainage, and wall mounting. AC uninstallation and relocation also available. Vrv/VRF multi-split systems for offices. Same-day installation.', category: 'AC Repair', price: 1500, priceUnit: 'per_job', location: { city: 'Delhi', state: 'Delhi', ...CITY.Delhi }, avgRating: 4.4, totalReviews: 9, tags: ['ac installation', 'relocation'] },

    // PAINTER
    { provider: providers[11]._id, title: 'Interior Home Painting — Premium Emulsion', description: 'Complete interior painting with Asian Paints Royale / Berger Silk Glamour / Nerolac Excel. Includes wall putty, primer, and 2 coats. Free color consultation with Asian Paints Colour Spectra. Clean and tidy work. Per sq.ft pricing available.', category: 'Painter', price: 22, priceUnit: 'per_hour', location: { city: 'Bangalore', state: 'Karnataka', ...CITY.Bangalore }, avgRating: 4.6, totalReviews: 19, tags: ['painting', 'interior', 'asian paints'] },
    { provider: providers[11]._id, title: 'Texture Painting & Accent Wall Design', description: 'Designer texture finishes — Italian marble, stucco, metallic, rustic, and wood texture. Asian Paints Royale Play and Berger Silk Illusions. Transform any room with a stunning feature wall. Free 3D render preview before work starts.', category: 'Painter', price: 3500, priceUnit: 'per_job', location: { city: 'Bangalore', state: 'Karnataka', ...CITY.Bangalore }, avgRating: 4.7, totalReviews: 10, tags: ['texture', 'accent wall', 'design'] },
    { provider: providers[11]._id, title: 'Exterior Painting & Waterproofing', description: 'Weather-proof exterior painting using Apex Ultima, Berger Weathercoat, or Nerolac Excel Total. Includes crack filling, anti-fungal treatment, and waterproofing primer. Scaffolding and safety equipment included. 5-year warranty.', category: 'Painter', price: 18, priceUnit: 'per_hour', location: { city: 'Bangalore', state: 'Karnataka', ...CITY.Bangalore }, avgRating: 4.5, totalReviews: 7, tags: ['exterior', 'waterproofing', 'weather'] },

    // MECHANIC
    { provider: providers[12]._id, title: 'Full Car Service & Engine Tuning', description: 'Comprehensive car service — engine oil change (Castrol/Mobil), oil filter, air filter, spark plugs, brake inspection, coolant top-up, AC check, underbody wash, and 20-point safety inspection. All car brands. Doorstep service available.', category: 'Mechanic', price: 2500, priceUnit: 'per_visit', location: { city: 'Mumbai', state: 'Maharashtra', ...CITY.Mumbai }, avgRating: 4.3, totalReviews: 16, tags: ['car service', 'engine', 'oil change'] },
    { provider: providers[12]._id, title: 'Car Denting, Painting & Scratch Removal', description: 'Professional auto body repair — dent removal, scratch repair, bumper repair, full body painting, and rust treatment. PPF (Paint Protection Film) application available. Oven-baked finish. Insurance claim assistance provided.', category: 'Mechanic', price: 3000, priceUnit: 'per_job', location: { city: 'Mumbai', state: 'Maharashtra', ...CITY.Mumbai }, avgRating: 4.2, totalReviews: 8, tags: ['denting', 'painting', 'scratch'] },
    { provider: providers[13]._id, title: 'Bike & Scooter Complete Service', description: 'Full two-wheeler service — oil change, chain cleaning & lubing, brake adjustment, carburetor tuning, spark plug replacement, air filter cleaning, and general check-up. Royal Enfield, Honda, TVS, Bajaj, Hero, Yamaha — all brands.', category: 'Mechanic', price: 800, priceUnit: 'per_visit', location: { city: 'Kolkata', state: 'West Bengal', ...CITY.Kolkata }, avgRating: 4.4, totalReviews: 12, tags: ['bike', 'scooter', 'two-wheeler'] },
    { provider: providers[13]._id, title: 'Electric Scooter Service & Battery Check', description: 'Specialized service for electric scooters — Ola S1, Ather 450X, TVS iQube, Bajaj Chetak. Battery health check, controller diagnostics, brake pad replacement, tire change, and software update assistance.', category: 'Mechanic', price: 1200, priceUnit: 'per_visit', location: { city: 'Kolkata', state: 'West Bengal', ...CITY.Kolkata }, avgRating: 4.3, totalReviews: 5, tags: ['electric scooter', 'ev', 'battery'] },

    // CARPENTER
    { provider: providers[14]._id, title: 'Custom Modular Kitchen Design & Installation', description: 'Complete modular kitchen — base cabinets, wall cabinets, chimney hood, sink cutout, countertop, and accessories. Materials: marine plywood + laminate or acrylic finish. Soft-close hinges (Hettich/Hafele). 3D design preview. 10-year warranty on structure.', category: 'Carpenter', price: 1200, priceUnit: 'per_hour', location: { city: 'Pune', state: 'Maharashtra', ...CITY.Pune }, avgRating: 4.8, totalReviews: 22, tags: ['kitchen', 'modular', 'cabinet'] },
    { provider: providers[14]._id, title: 'Wardrobe & Storage Solutions', description: 'Custom sliding/hinged wardrobes, walk-in closets, shoe racks, and loft storage. Premium plywood with laminate, veneer, or lacquer finish. Internal organizers, LED strips, and mirror fitting included. Free design consultation.', category: 'Carpenter', price: 1000, priceUnit: 'per_hour', location: { city: 'Pune', state: 'Maharashtra', ...CITY.Pune }, avgRating: 4.7, totalReviews: 14, tags: ['wardrobe', 'storage', 'closet'] },

    // COOK
    { provider: providers[15]._id, title: 'Daily Home Cook — North & South Indian', description: 'Experienced home cook for daily breakfast, lunch, and dinner. Specializing in healthy North Indian (dal, sabzi, roti, rice, raita) and South Indian (idli, dosa, sambar, rasam) cuisine. Gujarati and Maharashtrian thalis also available. Veg & non-veg both.', category: 'Cook', price: 8000, priceUnit: 'per_job', location: { city: 'Mumbai', state: 'Maharashtra', ...CITY.Mumbai }, avgRating: 4.8, totalReviews: 30, tags: ['home cook', 'daily', 'indian food'] },
    { provider: providers[15]._id, title: 'Party & Event Catering Service', description: 'Catering for house parties, birthdays, poojas, kitty parties, and small weddings (10-200 guests). Multi-cuisine menu — Indian, Chinese, Continental, Chaat counter, live dosa counter. Crockery, serving staff, and setup included.', category: 'Cook', price: 350, priceUnit: 'per_visit', location: { city: 'Mumbai', state: 'Maharashtra', ...CITY.Mumbai }, avgRating: 4.7, totalReviews: 18, tags: ['catering', 'party', 'event'] },

    // FITNESS TRAINER
    { provider: providers[16]._id, title: 'Personal Fitness Training — Home Visits', description: 'Customized fitness program at your home or apartment gym. Covers weight loss, muscle building, strength training, and flexibility. Diet plan included (Indian cuisine friendly). Progress tracking with weekly check-ins. Equipment provided for home sessions.', category: 'Fitness Trainer', price: 1500, priceUnit: 'per_hour', location: { city: 'Bangalore', state: 'Karnataka', ...CITY.Bangalore }, avgRating: 4.7, totalReviews: 20, tags: ['fitness', 'personal training', 'weight loss'] },
    { provider: providers[16]._id, title: 'Yoga & Meditation Classes (Group/Private)', description: 'Traditional Hatha Yoga, Power Yoga, Ashtanga, and Pranayama. Suitable for beginners to advanced practitioners. Stress management, back pain relief, and flexibility improvement focus. Morning/evening batches. Corporate yoga workshops also offered.', category: 'Fitness Trainer', price: 800, priceUnit: 'per_hour', location: { city: 'Bangalore', state: 'Karnataka', ...CITY.Bangalore }, avgRating: 4.8, totalReviews: 15, tags: ['yoga', 'meditation', 'wellness'] },

    // PEST CONTROL
    { provider: providers[17]._id, title: 'Complete Home Pest Control Treatment', description: 'Comprehensive pest control for cockroaches, ants, lizards, silverfish, and spiders. Gel + spray treatment for kitchen and bathrooms. Odorless, child-safe, and pet-friendly. Single service or annual AMC (3 visits/year). 60-day guarantee.', category: 'Pest Control', price: 1200, priceUnit: 'per_visit', location: { city: 'Hyderabad', state: 'Telangana', ...CITY.Hyderabad }, avgRating: 4.5, totalReviews: 18, tags: ['pest control', 'cockroach', 'home'] },
    { provider: providers[17]._id, title: 'Termite Treatment & Wood Borer Control', description: 'Professional anti-termite treatment for homes, offices, and furniture. Pre-construction and post-construction solutions. TERMIN-8 chemical treatment or baiting system. 5-year warranty. Also covers wood borer treatment for wooden furniture.', category: 'Pest Control', price: 5000, priceUnit: 'per_job', location: { city: 'Hyderabad', state: 'Telangana', ...CITY.Hyderabad }, avgRating: 4.4, totalReviews: 8, tags: ['termite', 'wood borer', 'anti-termite'] },

    // GARDENER
    { provider: providers[18]._id, title: 'Terrace & Balcony Garden Setup', description: 'Complete terrace/balcony garden design and setup — soil, pots, plants, drip irrigation, vertical garden frames, and grow bags. Includes 20 seasonal plants, herbs, and flowering varieties. Organic kitchen garden option with veggies. Monthly maintenance available.', category: 'Gardener', price: 5000, priceUnit: 'per_job', location: { city: 'Chennai', state: 'Tamil Nadu', ...CITY.Chennai }, avgRating: 4.5, totalReviews: 11, tags: ['terrace garden', 'balcony', 'plants'] },
    { provider: providers[18]._id, title: 'Lawn Maintenance & Landscaping', description: 'Regular lawn mowing, hedge trimming, weed removal, fertilizing, and pest spraying. Landscape design for villas and farmhouses. Artificial grass installation. Decorative stone and pebble pathways. Monthly packages from ₹2,000.', category: 'Gardener', price: 2000, priceUnit: 'per_visit', location: { city: 'Chennai', state: 'Tamil Nadu', ...CITY.Chennai }, avgRating: 4.3, totalReviews: 6, tags: ['lawn', 'landscaping', 'maintenance'] },

    // APPLIANCE REPAIR
    { provider: providers[19]._id, title: 'Washing Machine Repair & Service', description: 'Front-load and top-load washing machine repair — drum issues, water leakage, spin problems, PCB repair, motor replacement, and drainage issues. Samsung, LG, Whirlpool, Bosch, IFB, Haier — all brands. Genuine spare parts with warranty.', category: 'Appliance Repair', price: 500, priceUnit: 'per_visit', location: { city: 'Kolkata', state: 'West Bengal', ...CITY.Kolkata }, avgRating: 4.3, totalReviews: 14, tags: ['washing machine', 'repair', 'appliance'] },
    { provider: providers[19]._id, title: 'Refrigerator & Microwave Repair', description: 'Fridge repair — gas refilling, compressor, thermostat, defrost issue, water leakage. Microwave repair — magnetron, turntable motor, door switch, touchpad issues. Same-day service for most repairs. 60-day warranty.', category: 'Appliance Repair', price: 600, priceUnit: 'per_visit', location: { city: 'Kolkata', state: 'West Bengal', ...CITY.Kolkata }, avgRating: 4.2, totalReviews: 9, tags: ['refrigerator', 'microwave', 'repair'] },

    // DRIVER
    { provider: providers[20]._id, title: 'Personal Driver — Monthly/Daily Hire', description: 'Reliable personal driver for daily office commute, shopping, school pickup-drop, and errands. Clean driving record. Knowledge of all Delhi-NCR routes. Available for 8-hour or 12-hour shifts. Overtime at ₹100/hr. Both manual and automatic cars.', category: 'Driver', price: 15000, priceUnit: 'per_job', location: { city: 'Delhi', state: 'Delhi', ...CITY.Delhi }, avgRating: 4.6, totalReviews: 20, tags: ['driver', 'personal', 'monthly'] },
    { provider: providers[20]._id, title: 'Outstation & Airport Transfer Driver', description: 'Professional driver for outstation trips (Delhi to Jaipur, Agra, Shimla, Manali, Chandigarh etc.), airport pickup/drop (IGI Terminal 1/2/3), and long-distance travel. Night driving experience. Luggage assistance. AC sedan/SUV available.', category: 'Driver', price: 2500, priceUnit: 'per_visit', location: { city: 'Delhi', state: 'Delhi', ...CITY.Delhi }, avgRating: 4.7, totalReviews: 14, tags: ['outstation', 'airport', 'travel'] },

    // GUJARAT / AHMEDABAD SERVICES
    { provider: providers[21]._id, title: 'Home Electrical Wiring & Repair — Ahmedabad', description: 'Complete home wiring for 1BHK to 4BHK. MCB panel setup, concealed wiring, fan points, light points, AC points. Using Havells/Polycab wires. Serving Satellite, Vastrapur, Prahladnagar, Bopal, SG Highway. 1-year warranty.', category: 'Electrician', price: 600, priceUnit: 'per_visit', location: { city: 'Ahmedabad', state: 'Gujarat', ...CITY.Ahmedabad }, avgRating: 4.6, totalReviews: 22, tags: ['wiring', 'electrical', 'ahmedabad'] },
    { provider: providers[21]._id, title: 'Fan & LED Light Installation — Gujarat', description: 'Ceiling fan, exhaust fan, decorative fan, and LED panel light installation. Brands: Crompton, Havells, Orient, Atomberg, Philips. Old fan removal and wiring upgrade included. Same-day service in Ahmedabad.', category: 'Electrician', price: 200, priceUnit: 'per_visit', location: { city: 'Ahmedabad', state: 'Gujarat', ...CITY.Ahmedabad }, avgRating: 4.7, totalReviews: 15, tags: ['fan', 'led', 'light'] },

    { provider: providers[22]._id, title: 'Bathroom Plumbing & Leak Repair — Ahmedabad', description: 'Expert bathroom plumbing — tap/faucet installation, shower fitting, geyser connection, commode repair, basin plumbing. Cera, Jaquar, Hindware fittings. Emergency water leak repair. Serving all Ahmedabad areas.', category: 'Plumber', price: 300, priceUnit: 'per_visit', location: { city: 'Ahmedabad', state: 'Gujarat', ...CITY.Ahmedabad }, avgRating: 4.5, totalReviews: 18, tags: ['plumbing', 'bathroom', 'ahmedabad'] },
    { provider: providers[22]._id, title: 'RO Water Purifier Installation & Service', description: 'RO/UV/UF water purifier installation, filter replacement, membrane cleaning, and AMC. Kent, Aquaguard, Livpure, Pureit. Free water TDS testing. Annual maintenance packages from ₹1,500.', category: 'Plumber', price: 350, priceUnit: 'per_visit', location: { city: 'Ahmedabad', state: 'Gujarat', ...CITY.Ahmedabad }, avgRating: 4.4, totalReviews: 12, tags: ['ro', 'water purifier', 'filter'] },

    { provider: providers[23]._id, title: 'Full Home Deep Cleaning — Ahmedabad', description: 'Complete home deep cleaning — living room, bedrooms, kitchen, bathrooms, balcony. Includes floor scrubbing, wall cleaning, fan/AC cleaning, window cleaning, and sanitization. Eco-friendly products. 2BHK/3BHK packages available.', category: 'Cleaner', price: 1200, priceUnit: 'per_job', location: { city: 'Ahmedabad', state: 'Gujarat', ...CITY.Ahmedabad }, avgRating: 4.7, totalReviews: 25, tags: ['deep cleaning', 'home', 'ahmedabad'] },
    { provider: providers[23]._id, title: 'Sofa, Carpet & Mattress Cleaning', description: 'Professional sofa shampooing, carpet deep cleaning, and mattress sanitization. Removes stains, dust mites, allergens, and pet hair. Dry cleaning for delicate fabrics. Same-day service. Serving entire Ahmedabad city.', category: 'Cleaner', price: 800, priceUnit: 'per_job', location: { city: 'Ahmedabad', state: 'Gujarat', ...CITY.Ahmedabad }, avgRating: 4.6, totalReviews: 14, tags: ['sofa cleaning', 'carpet', 'mattress'] },

    { provider: providers[24]._id, title: 'Daily Gujarati Thali — Home Cook', description: 'Authentic Gujarati home cooking — dal, kadhi, sabzi, roti, rice, papad, pickle, sweet. Pure vegetarian. Jain food available (no onion/garlic). Monthly tiffin service for families and offices. Also serves Rajasthani thali.', category: 'Cook', price: 3500, priceUnit: 'per_job', location: { city: 'Ahmedabad', state: 'Gujarat', ...CITY.Ahmedabad }, avgRating: 4.9, totalReviews: 35, tags: ['gujarati', 'thali', 'home cook', 'jain'] },
    { provider: providers[24]._id, title: 'Party Catering — Gujarati & Jain Food', description: 'Catering for house parties, birthdays, poojas, and weddings (20-50 guests package). Pure veg Gujarati and Jain menu. Famous for undhiyu, dal dhokli, fafda-jalebi, handvo, and live chaat counter. Crockery and serving included.', category: 'Cook', price: 4000, priceUnit: 'per_job', location: { city: 'Ahmedabad', state: 'Gujarat', ...CITY.Ahmedabad }, avgRating: 4.8, totalReviews: 20, tags: ['catering', 'party', 'gujarati'] },

    { provider: providers[25]._id, title: 'Custom Furniture & Modular Kitchen — Ahmedabad', description: 'Custom-made furniture — beds, dining tables, TV units, study tables, and modular kitchens. Teak, sheesham, and premium plywood. Soft-close fittings (Hettich/Hafele). 3D design visualization. Free home visit. 10-year warranty on structure.', category: 'Carpenter', price: 450, priceUnit: 'per_hour', location: { city: 'Ahmedabad', state: 'Gujarat', ...CITY.Ahmedabad }, avgRating: 4.6, totalReviews: 19, tags: ['furniture', 'modular kitchen', 'ahmedabad'] },
    { provider: providers[25]._id, title: 'Wardrobe & Wooden Almirah — Gujarat', description: 'Custom sliding and hinged wardrobes, wooden almirahs, shoe racks, and loft storage. Laminate, veneer, or lacquer finish. Internal organizers, LED strips, and mirror. Premium quality at affordable prices. All Ahmedabad areas served.', category: 'Carpenter', price: 350, priceUnit: 'per_hour', location: { city: 'Ahmedabad', state: 'Gujarat', ...CITY.Ahmedabad }, avgRating: 4.5, totalReviews: 11, tags: ['wardrobe', 'almirah', 'storage'] },
  ]);

  // ═══════════════════════════════════════════
  //  SAMPLE BOOKINGS & REVIEWS for realism
  // ═══════════════════════════════════════════
  const booking1 = await Booking.create({
    customer: customers[0]._id, provider: providers[0]._id, service: services[0]._id,
    date: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000), timeSlot: '10:00 AM - 12:00 PM',
    status: 'completed', totalPrice: 1500, isPaid: true,
    notes: 'Need full house rewiring for 2BHK flat', address: '302, Sai Apartments, Andheri West, Mumbai'
  });

  const booking2 = await Booking.create({
    customer: customers[1]._id, provider: providers[4]._id, service: services[9]._id,
    date: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000), timeSlot: '04:00 PM - 06:00 PM',
    status: 'completed', totalPrice: 800, isPaid: true,
    notes: 'JEE preparation for my daughter, Class 11', address: '45, Green Park, New Delhi'
  });

  const booking3 = await Booking.create({
    customer: customers[2]._id, provider: providers[6]._id, service: services[14]._id,
    date: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000), timeSlot: '08:00 AM - 10:00 AM',
    status: 'confirmed', totalPrice: 3500,
    notes: 'Deep cleaning for 3BHK apartment', address: '501, Prestige Towers, Whitefield, Bangalore'
  });

  const booking4 = await Booking.create({
    customer: customers[0]._id, provider: providers[8]._id, service: services[19]._id,
    date: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000), timeSlot: '02:00 PM - 04:00 PM',
    status: 'pending', totalPrice: 3500,
    notes: 'Party makeup for anniversary celebration', address: '1201, Hiranandani Gardens, Powai, Mumbai'
  });

  // Create payments for completed bookings
  await Payment.create([
    { booking: booking1._id, customer: customers[0]._id, amount: 1500, method: 'upi', status: 'completed' },
    { booking: booking2._id, customer: customers[1]._id, amount: 800, method: 'card', status: 'completed' },
  ]);

  // Create reviews for completed bookings
  await Review.create([
    {
      customer: customers[0]._id, provider: providers[0]._id, service: services[0]._id, booking: booking1._id,
      rating: 5, comment: 'Rajesh did an excellent job with the rewiring. Very professional, used quality Havells wiring, and finished ahead of schedule. The switchboard placement was exactly as discussed. Highly recommended for any electrical work in Mumbai!'
    },
    {
      customer: customers[1]._id, provider: providers[4]._id, service: services[9]._id, booking: booking2._id,
      rating: 5, comment: 'Anita ma\'am is an incredible tutor! My daughter\'s physics concepts are so much clearer now. She explains complex JEE problems in a very simple way. The practice sheets she provides are excellent. Already seeing improvement in test scores.'
    },
  ]);

  console.log('✅ Indian market data seeded!');
  console.log(`   📊 ${customers.length} customers, ${providers.length} providers, ${services.length} services`);
  console.log('');
  console.log('📧 Demo Accounts (password for all: demo123):');
  console.log('   ── Customers ──');
  console.log('   rahul@demo.com   (Mumbai)    priya@demo.com   (Delhi)');
  console.log('   amit@demo.com    (Bangalore) sneha@demo.com   (Chennai)');
  console.log('   arun@demo.com    (Pune)      kavita@demo.com  (Hyderabad)');
  console.log('   ravi@demo.com    (Kolkata)');
  console.log('   ── Providers ──');
  console.log('   rajesh@demo.com  (Electrician, Mumbai)');
  console.log('   suresh@demo.com  (Plumber, Mumbai)');
  console.log('   anita@demo.com   (Tutor, Delhi)');
  console.log('   vikram@demo.com  (Cleaner, Bangalore)');
  console.log('   deepa@demo.com   (Beauty, Mumbai)');
  console.log('   manoj@demo.com   (AC Repair, Delhi)');
  console.log('   kiran@demo.com   (Painter, Bangalore)');
  console.log('   sanjay@demo.com  (Mechanic, Mumbai)');
  console.log('   ramu@demo.com    (Carpenter, Pune)');
  console.log('   laxmi@demo.com   (Cook, Mumbai)');
  console.log('   arjunk@demo.com  (Fitness, Bangalore)');
  console.log('   ganesh@demo.com  (Pest Control, Hyderabad)');
  console.log('   + 9 more providers...');
};

module.exports = connectDB;
