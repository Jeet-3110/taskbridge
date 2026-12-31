<?php

namespace Database\Seeders;

use App\Models\Booking;
use App\Models\Payment;
use App\Models\Review;
use App\Models\Service;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        if (User::count() > 0) {
            return;
        }

        $demoPassword = Hash::make('demo123');

        $cities = [
            'Mumbai' => ['lat' => 19.0760, 'lng' => 72.8777],
            'Delhi' => ['lat' => 28.7041, 'lng' => 77.1025],
            'Bangalore' => ['lat' => 12.9716, 'lng' => 77.5946],
            'Chennai' => ['lat' => 13.0827, 'lng' => 80.2707],
            'Pune' => ['lat' => 18.5204, 'lng' => 73.8567],
            'Hyderabad' => ['lat' => 17.3850, 'lng' => 78.4867],
            'Kolkata' => ['lat' => 22.5726, 'lng' => 88.3639],
            'Ahmedabad' => ['lat' => 23.0225, 'lng' => 72.5714],
            'Surat' => ['lat' => 21.1702, 'lng' => 72.8311],
        ];

        // ═══════════════════════════════════════════
        //  CUSTOMERS — across major Indian cities
        // ═══════════════════════════════════════════
        $customerData = [
            ['name' => 'Rahul Sharma', 'email' => 'rahul@demo.com', 'phone' => '+91 98765 43210', 'city' => 'Mumbai', 'state' => 'Maharashtra', 'pincode' => '400001'],
            ['name' => 'Priya Patel', 'email' => 'priya@demo.com', 'phone' => '+91 87654 32109', 'city' => 'Delhi', 'state' => 'Delhi', 'pincode' => '110001'],
            ['name' => 'Amit Singh', 'email' => 'amit@demo.com', 'phone' => '+91 76543 21098', 'city' => 'Bangalore', 'state' => 'Karnataka', 'pincode' => '560001'],
            ['name' => 'Sneha Iyer', 'email' => 'sneha@demo.com', 'phone' => '+91 99001 12233', 'city' => 'Chennai', 'state' => 'Tamil Nadu', 'pincode' => '600001'],
            ['name' => 'Arun Verma', 'email' => 'arun@demo.com', 'phone' => '+91 88776 65544', 'city' => 'Pune', 'state' => 'Maharashtra', 'pincode' => '411001'],
            ['name' => 'Kavita Joshi', 'email' => 'kavita@demo.com', 'phone' => '+91 77889 00112', 'city' => 'Hyderabad', 'state' => 'Telangana', 'pincode' => '500001'],
            ['name' => 'Ravi Prasad', 'email' => 'ravi@demo.com', 'phone' => '+91 66554 43322', 'city' => 'Kolkata', 'state' => 'West Bengal', 'pincode' => '700001'],
            ['name' => 'Hardik Joshi', 'email' => 'hardik@demo.com', 'phone' => '+91 99001 22334', 'city' => 'Ahmedabad', 'state' => 'Gujarat', 'pincode' => '380001'],
        ];

        $customers = [];
        foreach ($customerData as $data) {
            $coords = $cities[$data['city']];
            $customers[] = User::create([
                'name' => $data['name'],
                'email' => $data['email'],
                'password' => $demoPassword,
                'role' => 'user',
                'phone' => $data['phone'],
                'city' => $data['city'],
                'state' => $data['state'],
                'pincode' => $data['pincode'],
                'lat' => $coords['lat'],
                'lng' => $coords['lng'],
            ]);
        }

        // ═══════════════════════════════════════════
        //  PROVIDERS — skilled workers across India
        // ═══════════════════════════════════════════
        $providerData = [
            // --- ELECTRICIANS ---
            [
                'name' => 'Rajesh Kumar',
                'email' => 'rajesh@demo.com',
                'phone' => '+91 99887 76655',
                'city' => 'Mumbai', 'state' => 'Maharashtra', 'pincode' => '400002',
                'skills' => ['Wiring', 'Fan Installation', 'MCB Repair', 'Switchboard', 'LED Lighting', 'Inverter Setup'],
                'bio' => 'ITI-certified electrician with 12+ years of experience in residential & commercial wiring. Served 2,000+ homes across Mumbai. Expert in smart home electrical solutions, inverter/UPS installation, and complete rewiring. All work comes with a 1-year warranty.',
                'avg_rating' => 4.7, 'total_reviews' => 48,
            ],
            [
                'name' => 'Dinesh Thakur',
                'email' => 'dinesh@demo.com',
                'phone' => '+91 98234 56789',
                'city' => 'Delhi', 'state' => 'Delhi', 'pincode' => '110002',
                'skills' => ['Home Automation', 'CCTV Wiring', 'Electrical Panel', 'Short Circuit Repair', 'Earthing'],
                'bio' => 'Licensed electrician specializing in home automation and security systems. Former Delhi Metro electrical team member. Expert at diagnosing complex electrical faults and power-saving solutions.',
                'avg_rating' => 4.6, 'total_reviews' => 35,
            ],
            // --- PLUMBERS ---
            [
                'name' => 'Suresh Yadav',
                'email' => 'suresh@demo.com',
                'phone' => '+91 88776 65544',
                'city' => 'Mumbai', 'state' => 'Maharashtra', 'pincode' => '400003',
                'skills' => ['Pipe Fitting', 'Leak Repair', 'Bathroom Fitting', 'Water Tank', 'RO Installation', 'Geyser Repair'],
                'bio' => 'Professional plumber with 8 years of experience. Specialized in Jaquar, Kohler, and Hindware fittings. Emergency leak repair within 2 hours. Serving Andheri, Bandra, Juhu, and Goregaon areas.',
                'avg_rating' => 4.5, 'total_reviews' => 39,
            ],
            [
                'name' => 'Manoj Pillai',
                'email' => 'manojp@demo.com',
                'phone' => '+91 94567 89012',
                'city' => 'Chennai', 'state' => 'Tamil Nadu', 'pincode' => '600002',
                'skills' => ['Pipeline Repair', 'Motor Pump', 'Overhead Tank', 'Sump Cleaning', 'Drainage'],
                'bio' => 'Experienced plumber based in Chennai with expertise in bore well motor maintenance, overhead tank cleaning, and monsoon waterproofing. Quick response time and affordable rates.',
                'avg_rating' => 4.3, 'total_reviews' => 22,
            ],
            // --- TUTORS ---
            [
                'name' => 'Anita Desai',
                'email' => 'anita@demo.com',
                'phone' => '+91 77665 54433',
                'city' => 'Delhi', 'state' => 'Delhi', 'pincode' => '110003',
                'skills' => ['Mathematics', 'Science', 'English', 'Computer Science', 'JEE Prep', 'NEET Prep'],
                'bio' => 'M.Sc. Gold Medalist from Delhi University. 6+ years of teaching experience with a 95% student success rate. Specialized in IIT-JEE and NEET foundation courses. CBSE & ICSE board expert. Online and offline classes available.',
                'avg_rating' => 4.9, 'total_reviews' => 67,
            ],
            [
                'name' => 'Mohammed Farhan',
                'email' => 'farhan@demo.com',
                'phone' => '+91 93456 78901',
                'city' => 'Hyderabad', 'state' => 'Telangana', 'pincode' => '500002',
                'skills' => ['Python', 'Java', 'Web Development', 'Data Science', 'Machine Learning'],
                'bio' => 'Software engineer from IIIT Hyderabad turned full-time educator. Teaching programming and data science to 100+ students. Industry-relevant curriculum with hands-on projects. Students placed at TCS, Infosys, Wipro, and startups.',
                'avg_rating' => 4.8, 'total_reviews' => 44,
            ],
            // --- CLEANERS ---
            [
                'name' => 'Vikram Mehta',
                'email' => 'vikram@demo.com',
                'phone' => '+91 66554 43322',
                'city' => 'Bangalore', 'state' => 'Karnataka', 'pincode' => '560002',
                'skills' => ['Deep Cleaning', 'Sofa Cleaning', 'Kitchen Cleaning', 'Bathroom Cleaning', 'Pest Control', 'Move-in Cleaning'],
                'bio' => 'Professional cleaning agency with a team of 15 trained staff. ISO-certified cleaning products. Served 5,000+ homes in Bangalore. Specialized in post-construction cleanup, move-in/move-out cleaning, and office sanitization.',
                'avg_rating' => 4.4, 'total_reviews' => 53,
            ],
            [
                'name' => 'Nalini Krishnan',
                'email' => 'nalini@demo.com',
                'phone' => '+91 99876 54321',
                'city' => 'Pune', 'state' => 'Maharashtra', 'pincode' => '411002',
                'skills' => ['Home Cleaning', 'Office Cleaning', 'Carpet Shampooing', 'Window Cleaning', 'Sanitization'],
                'bio' => 'Eco-friendly cleaning services using organic products. Safe for kids and pets. Regular maid service, deep cleaning, and party cleanup available across Pune. Flexible scheduling.',
                'avg_rating' => 4.6, 'total_reviews' => 28,
            ],
            // --- BEAUTY & SALON ---
            [
                'name' => 'Deepa Nair',
                'email' => 'deepa@demo.com',
                'phone' => '+91 55443 32211',
                'city' => 'Mumbai', 'state' => 'Maharashtra', 'pincode' => '400004',
                'skills' => ['Bridal Makeup', 'Party Makeup', 'Facial', 'Hair Styling', 'Mehndi', 'Nail Art'],
                'bio' => 'Celebrity makeup artist with 10 years of experience. Trained at Lakme Academy. Worked on 500+ weddings including destination events. Premium brands used: MAC, Huda Beauty, Charlotte Tilbury.',
                'avg_rating' => 4.8, 'total_reviews' => 72,
            ],
            [
                'name' => 'Simran Kaur',
                'email' => 'simran@demo.com',
                'phone' => '+91 98123 45678',
                'city' => 'Delhi', 'state' => 'Delhi', 'pincode' => '110004',
                'skills' => ['Hair Spa', 'Keratin Treatment', 'Hair Coloring', 'Threading', 'Waxing', 'Cleanup'],
                'bio' => 'Professional beautician offering premium salon services at home. VLCC certified. Specializing in hair treatments, bridal packages, and skin care. Serving South Delhi and Gurgaon.',
                'avg_rating' => 4.7, 'total_reviews' => 38,
            ],
            // --- AC REPAIR ---
            [
                'name' => 'Manoj Tiwari',
                'email' => 'manoj@demo.com',
                'phone' => '+91 44332 21100',
                'city' => 'Delhi', 'state' => 'Delhi', 'pincode' => '110005',
                'skills' => ['AC Repair', 'AC Installation', 'Gas Refilling', 'AC Servicing', 'Compressor Repair', 'Deep Cleaning'],
                'bio' => 'AC repair specialist with 10 years experience. Factory trained for Samsung, LG, Daikin, Voltas, Blue Star, and Hitachi. Same-day service. 90-day warranty on all repairs. AMC packages available.',
                'avg_rating' => 4.5, 'total_reviews' => 41,
            ],
            // --- PAINTERS ---
            [
                'name' => 'Kiran Reddy',
                'email' => 'kiran@demo.com',
                'phone' => '+91 33221 10099',
                'city' => 'Bangalore', 'state' => 'Karnataka', 'pincode' => '560003',
                'skills' => ['Interior Painting', 'Exterior Painting', 'Texture Work', 'Waterproofing', 'POP Work', 'Wall Design'],
                'bio' => 'Professional painting contractor with a team of 20 painters. Asian Paints and Berger authorized applicator. Free color consultation with the Colour Spectra tool. Completed 800+ residential projects.',
                'avg_rating' => 4.6, 'total_reviews' => 33,
            ],
            // --- MECHANICS ---
            [
                'name' => 'Sanjay Gupta',
                'email' => 'sanjay@demo.com',
                'phone' => '+91 22110 09988',
                'city' => 'Mumbai', 'state' => 'Maharashtra', 'pincode' => '400005',
                'skills' => ['Car Service', 'Bike Repair', 'Engine Tuning', 'Denting Painting', 'Oil Change', 'Battery Replacement'],
                'bio' => 'Experienced automobile mechanic. Maruti Suzuki trained. Doorstep vehicle repair for all brands — Honda, Hyundai, Tata, Maruti, Toyota. Genuine spare parts. Roadside assistance available 24/7.',
                'avg_rating' => 4.3, 'total_reviews' => 25,
            ],
            [
                'name' => 'Pappu Khan',
                'email' => 'pappu@demo.com',
                'phone' => '+91 91234 56700',
                'city' => 'Kolkata', 'state' => 'West Bengal', 'pincode' => '700002',
                'skills' => ['Bike Service', 'Scooter Repair', 'Electric Vehicle', 'Puncture Repair', 'Modification'],
                'bio' => 'Two-wheeler specialist with 15 years experience. Expert in Royal Enfield, Honda, TVS, and Bajaj. Now also servicing electric scooters (Ola, Ather, TVS iQube). Workshop in Gariahat with pickup/drop.',
                'avg_rating' => 4.4, 'total_reviews' => 19,
            ],
            // --- CARPENTERS ---
            [
                'name' => 'Ramu Vishwakarma',
                'email' => 'ramu@demo.com',
                'phone' => '+91 97654 32100',
                'city' => 'Pune', 'state' => 'Maharashtra', 'pincode' => '411003',
                'skills' => ['Furniture Making', 'Kitchen Cabinet', 'Wardrobe', 'Door Frame', 'Bed Design', 'Wood Polish'],
                'bio' => '3rd generation carpenter with 20+ years experience. Custom furniture using teak, sheesham, and plywood. Modular kitchen specialist. Factory-finished quality at carpenter prices. Free home visit for measurement.',
                'avg_rating' => 4.7, 'total_reviews' => 36,
            ],
            // --- COOKS ---
            [
                'name' => 'Laxmi Devi',
                'email' => 'laxmi@demo.com',
                'phone' => '+91 88990 01122',
                'city' => 'Mumbai', 'state' => 'Maharashtra', 'pincode' => '400006',
                'skills' => ['North Indian', 'South Indian', 'Maharashtrian', 'Party Catering', 'Tiffin Service', 'Diet Food'],
                'bio' => 'Professional home cook with 15 years experience. Specializing in healthy home-style cooking — North Indian, Maharashtrian, Gujarati, and South Indian cuisine. Tiffin service for offices. Party orders for 10-200 people.',
                'avg_rating' => 4.8, 'total_reviews' => 55,
            ],
            // --- FITNESS ---
            [
                'name' => 'Arjun Kapoor',
                'email' => 'arjunk@demo.com',
                'phone' => '+91 77001 22334',
                'city' => 'Bangalore', 'state' => 'Karnataka', 'pincode' => '560004',
                'skills' => ['Yoga', 'Weight Training', 'CrossFit', 'Zumba', 'Nutrition', 'Rehab Fitness'],
                'bio' => 'Certified personal trainer (ACE & ISSA). Former national-level athlete. Specializing in weight loss, muscle building, and yoga. Home and online training sessions. Diet plan included. 200+ body transformations.',
                'avg_rating' => 4.7, 'total_reviews' => 31,
            ],
            // --- PEST CONTROL ---
            [
                'name' => 'Ganesh Shetty',
                'email' => 'ganesh@demo.com',
                'phone' => '+91 95678 12345',
                'city' => 'Hyderabad', 'state' => 'Telangana', 'pincode' => '500003',
                'skills' => ['Cockroach Control', 'Termite Treatment', 'Bed Bug Removal', 'Mosquito Control', 'Rat Control', 'Wood Borer'],
                'bio' => 'Licensed pest control operator with NPMA certification. Odorless and child-safe chemicals. Annual maintenance contracts available. 100% money-back guarantee if pests return within warranty period.',
                'avg_rating' => 4.5, 'total_reviews' => 29,
            ],
            // --- GARDENER ---
            [
                'name' => 'Ramesh Mali',
                'email' => 'ramesh@demo.com',
                'phone' => '+91 86543 21098',
                'city' => 'Chennai', 'state' => 'Tamil Nadu', 'pincode' => '600003',
                'skills' => ['Garden Design', 'Lawn Maintenance', 'Terrace Garden', 'Plant Care', 'Landscaping', 'Drip Irrigation'],
                'bio' => 'Professional gardener and landscape designer. Specialist in terrace gardens, vertical gardens, and low-maintenance xeriscaping. Monthly maintenance plans starting ₹2,000. Organic kitchen garden setup available.',
                'avg_rating' => 4.4, 'total_reviews' => 17,
            ],
            // --- APPLIANCE REPAIR ---
            [
                'name' => 'Ashok Prasad',
                'email' => 'ashok@demo.com',
                'phone' => '+91 92345 67890',
                'city' => 'Kolkata', 'state' => 'West Bengal', 'pincode' => '700003',
                'skills' => ['Washing Machine', 'Refrigerator', 'Microwave', 'Dishwasher', 'Chimney', 'Water Purifier'],
                'bio' => 'Multi-brand home appliance repair expert. Samsung, LG, Whirlpool, Bosch, IFB authorized service. 15 years experience. Genuine spare parts with warranty. Same-day repair in most cases.',
                'avg_rating' => 4.3, 'total_reviews' => 21,
            ],
            // --- DRIVER ---
            [
                'name' => 'Sunil Chauhan',
                'email' => 'sunil@demo.com',
                'phone' => '+91 99112 23344',
                'city' => 'Delhi', 'state' => 'Delhi', 'pincode' => '110006',
                'skills' => ['Personal Driver', 'Outstation', 'Airport Transfer', 'Wedding Car', 'Corporate', 'Night Shift'],
                'bio' => 'Professional driver with valid commercial license. 12 years of accident-free driving. Experienced in luxury cars — BMW, Mercedes, Audi. Available for daily, outstation, and airport transfers. Pan-India travel.',
                'avg_rating' => 4.6, 'total_reviews' => 34,
            ],
            // --- GUJARAT PROVIDERS ---
            [
                'name' => 'Jayesh Patel',
                'email' => 'jayesh@demo.com',
                'phone' => '+91 97265 43210',
                'city' => 'Ahmedabad', 'state' => 'Gujarat', 'pincode' => '380015',
                'skills' => ['Wiring', 'Fan Installation', 'MCB Repair', 'LED Lighting', 'Inverter Setup', 'Smart Switch'],
                'bio' => 'ITI-certified electrician based in Ahmedabad with 10+ years experience. Serving Satellite, Vastrapur, Prahladnagar, Bopal, and SG Highway areas. Expert in residential wiring, smart home switches, and solar panel installation.',
                'avg_rating' => 4.6, 'total_reviews' => 38,
            ],
            [
                'name' => 'Bhavesh Shah',
                'email' => 'bhavesh@demo.com',
                'phone' => '+91 94268 12345',
                'city' => 'Ahmedabad', 'state' => 'Gujarat', 'pincode' => '380009',
                'skills' => ['Pipe Fitting', 'Leak Repair', 'Bathroom Fitting', 'RO Installation', 'Geyser Repair', 'Borewell'],
                'bio' => 'Professional plumber with 12 years experience in Ahmedabad. Expert in Jaquar and Cera fittings. Serving Maninagar, Navrangpura, Ellis Bridge, Bodakdev. Emergency leak repair within 1 hour. All work guaranteed.',
                'avg_rating' => 4.5, 'total_reviews' => 28,
            ],
            [
                'name' => 'Nisha Ben',
                'email' => 'nisha@demo.com',
                'phone' => '+91 89801 23456',
                'city' => 'Ahmedabad', 'state' => 'Gujarat', 'pincode' => '380054',
                'skills' => ['Deep Cleaning', 'Kitchen Cleaning', 'Bathroom Cleaning', 'Sofa Cleaning', 'Pest Control'],
                'bio' => 'Professional home cleaning service in Ahmedabad. Deep cleaning, kitchen chimney cleaning, bathroom sanitization, and sofa/carpet shampooing. Eco-friendly chemicals. Serving all areas of Ahmedabad. Same-day booking available.',
                'avg_rating' => 4.7, 'total_reviews' => 42,
            ],
            [
                'name' => 'Meena Ben Raval',
                'email' => 'meena@demo.com',
                'phone' => '+91 97128 45678',
                'city' => 'Ahmedabad', 'state' => 'Gujarat', 'pincode' => '380007',
                'skills' => ['Gujarati', 'Rajasthani', 'Jain Food', 'Party Catering', 'Tiffin Service', 'Diet Food'],
                'bio' => 'Experienced home cook specializing in authentic Gujarati and Jain cuisine. Thali service, tiffin for offices, party orders for 10-500 people. Pure vegetarian kitchen. Famous for undhiyu, dhokla, fafda, and traditional Gujarati thali.',
                'avg_rating' => 4.9, 'total_reviews' => 60,
            ],
            [
                'name' => 'Prakash Suthar',
                'email' => 'prakash@demo.com',
                'phone' => '+91 81283 67890',
                'city' => 'Ahmedabad', 'state' => 'Gujarat', 'pincode' => '380013',
                'skills' => ['Furniture Making', 'Kitchen Cabinet', 'Wardrobe', 'Door Frame', 'Wood Polish', 'Modular Kitchen'],
                'bio' => 'Master carpenter based in Ahmedabad. 18 years experience in custom furniture, modular kitchens, and wardrobes. Using teak, sheesham, and premium plywood. Free home visit and 3D design. Serving all Ahmedabad areas.',
                'avg_rating' => 4.6, 'total_reviews' => 32,
            ],
            [
                'name' => 'Ankit Parmar',
                'email' => 'ankit.parmar@demo.test',
                'phone' => '+91 99900 00026',
                'city' => 'Ahmedabad', 'state' => 'Gujarat', 'pincode' => '380016',
                'skills' => ['Fan Installation', 'LED Lighting', 'Wiring'],
                'bio' => 'Ahmedabad electrician focused on ceiling fan, decorative light, and LED panel installation. Includes safe wiring checks and removal of old fixtures.',
                'avg_rating' => 4.7, 'total_reviews' => 15,
            ],
            [
                'name' => 'Kunal Desai',
                'email' => 'kunal.desai@demo.test',
                'phone' => '+91 99900 00027',
                'city' => 'Ahmedabad', 'state' => 'Gujarat', 'pincode' => '380010',
                'skills' => ['RO Installation', 'Water Purifier Service', 'Filter Replacement'],
                'bio' => 'Ahmedabad water purifier technician offering RO and UV installation, filter replacement, membrane cleaning, and maintenance.',
                'avg_rating' => 4.4, 'total_reviews' => 12,
            ],
            [
                'name' => 'Ravi Trivedi',
                'email' => 'ravi.trivedi@demo.test',
                'phone' => '+91 99900 00028',
                'city' => 'Ahmedabad', 'state' => 'Gujarat', 'pincode' => '380008',
                'skills' => ['Gujarati Cooking', 'Party Catering', 'Jain Food'],
                'bio' => 'Ahmedabad home cook specializing in Gujarati and Jain meals, event catering, and traditional thali service.',
                'avg_rating' => 4.8, 'total_reviews' => 20,
            ],
            [
                'name' => 'Vishal Prajapati',
                'email' => 'vishal.prajapati@demo.test',
                'phone' => '+91 99900 00029',
                'city' => 'Ahmedabad', 'state' => 'Gujarat', 'pincode' => '380014',
                'skills' => ['Wardrobe', 'Storage Solutions', 'Furniture Making'],
                'bio' => 'Ahmedabad carpenter creating custom wardrobes, sliding storage, and fitted furniture with practical space-saving layouts.',
                'avg_rating' => 4.5, 'total_reviews' => 11,
            ],
            [
                'name' => 'Pooja Shah',
                'email' => 'pooja.shah@demo.test',
                'phone' => '+91 99900 00030',
                'city' => 'Ahmedabad', 'state' => 'Gujarat', 'pincode' => '380012',
                'skills' => ['Sofa Cleaning', 'Carpet Cleaning', 'Mattress Sanitization'],
                'bio' => 'Ahmedabad cleaning specialist for sofa shampooing, carpet deep cleaning, and mattress sanitization.',
                'avg_rating' => 4.6, 'total_reviews' => 14,
            ],
        ];

        $providers = [];
        foreach ($providerData as $data) {
            $coords = $cities[$data['city']];
            $providers[] = User::create([
                'name' => $data['name'],
                'email' => $data['email'],
                'password' => $demoPassword,
                'role' => 'provider',
                'phone' => $data['phone'],
                'city' => $data['city'],
                'state' => $data['state'],
                'pincode' => $data['pincode'],
                'lat' => $coords['lat'],
                'lng' => $coords['lng'],
                'skills' => $data['skills'],
                'bio' => $data['bio'],
                'avg_rating' => $data['avg_rating'],
                'total_reviews' => $data['total_reviews'],
                'is_verified' => true,
            ]);
        }

        // ═══════════════════════════════════════════
        //  SERVICES — realistic Indian market pricing
        // ═══════════════════════════════════════════
        $serviceData = [
            // ELECTRICIAN SERVICES
            [0, 'Complete Home Wiring & Electrical Setup', 'Full home electrical wiring for 1BHK/2BHK/3BHK. Includes switchboard installation, MCB/RCCB panel setup, concealed wiring, fan points, light points, and AC points. ISI-certified Havells/Polycab wires used. 1-year workmanship warranty. Free site inspection.', 'Electrician', 1500, 'per_visit', 'Mumbai', 'Maharashtra', 4.7, 20, ['wiring', 'electrical', 'home', 'havells']],
            [0, 'Ceiling Fan & Exhaust Fan Installation', 'Expert installation of ceiling fans (normal & BLDC energy-saving), exhaust fans, and decorative fans. Brands: Crompton, Havells, Orient, Atomberg. Includes proper anchor bolt mounting and wiring. Old fan removal included.', 'Electrician', 350, 'per_visit', 'Mumbai', 'Maharashtra', 4.8, 12, ['fan', 'installation']],
            [0, 'Inverter & UPS Installation + Battery Setup', 'Complete inverter and UPS setup for home and small office. Luminous, Microtek, Su-Kam, and Exide systems. Battery installation, earthing, and changeover switch. Load calculation and recommendation included.', 'Electrician', 800, 'per_visit', 'Mumbai', 'Maharashtra', 4.6, 8, ['inverter', 'ups', 'battery']],
            [1, 'Smart Home Automation & CCTV Installation', 'Transform your home with WiFi-controlled lights, smart switches, video doorbell, and CCTV camera setup. Brands: Hikvision, CP Plus, Syska Smart. Alexa/Google Home integration. Complete setup with mobile app training.', 'Electrician', 2500, 'per_visit', 'Delhi', 'Delhi', 4.7, 15, ['smart home', 'cctv', 'automation']],
            [1, 'Electrical Fault Finding & Short Circuit Repair', 'Expert troubleshooting for power failures, tripping MCBs, flickering lights, sparking sockets, and burning smell from wiring. Emergency same-day service. Proper earthing and safety audit included.', 'Electrician', 500, 'per_visit', 'Delhi', 'Delhi', 4.5, 18, ['fault', 'repair', 'emergency']],

            // PLUMBER SERVICES
            [2, 'Bathroom Plumbing & Leak Repair', 'Complete bathroom plumbing — faucet installation, shower fitting, commode repair, basin plumbing, and pipeline leak fixing. Jaquar, Kohler, Hindware, Parryware fittings. Emergency water leak repair within 2 hours.', 'Plumber', 500, 'per_visit', 'Mumbai', 'Maharashtra', 4.5, 24, ['plumbing', 'bathroom', 'leak']],
            [2, 'Kitchen Sink & Drainage Cleaning', 'Professional kitchen sink installation, drain pipe unclogging, and pipeline repair. Garbage disposal unit setup. High-pressure jet cleaning for blocked drains. Also covers washing machine and dishwasher water connection.', 'Plumber', 400, 'per_visit', 'Mumbai', 'Maharashtra', 4.4, 11, ['kitchen', 'drainage', 'sink']],
            [2, 'Water Tank Cleaning & Waterproofing', 'Overhead & underground tank cleaning with anti-bacterial treatment. Water purifier (RO/UV) installation & AMC. Terrace waterproofing to prevent seepage during monsoon. Sump motor repair and installation.', 'Plumber', 1200, 'per_job', 'Mumbai', 'Maharashtra', 4.3, 9, ['water tank', 'waterproofing']],
            [3, 'Motor Pump & Bore Well Service', 'Submersible pump installation, motor rewinding, bore well cleaning, and pressure booster pump setup. All brands — CRI, Kirloskar, Texmo. Pipeline from bore well to overhead tank. AMC available.', 'Plumber', 1500, 'per_visit', 'Chennai', 'Tamil Nadu', 4.3, 14, ['motor', 'bore well', 'pump']],

            // TUTOR SERVICES
            [4, 'IIT-JEE & NEET Foundation Course (Class 9-12)', 'Comprehensive coaching for IIT-JEE and NEET entrance exams. Physics, Chemistry, Mathematics/Biology. Topic-wise practice tests, previous year paper solving, and doubt clearing sessions. Weekend batches available. Proven results — 15+ students in IITs.', 'Tutor', 800, 'per_hour', 'Delhi', 'Delhi', 4.9, 30, ['jee', 'neet', 'coaching', 'entrance exam']],
            [4, 'CBSE/ICSE Board Exam Preparation (Class 6-12)', 'Personalized home tutoring for CBSE and ICSE board students. All subjects — Math, Science, English, Social Studies, Hindi. Regular chapter tests, worksheets, and performance tracking. Parent progress report every month.', 'Tutor', 600, 'per_hour', 'Delhi', 'Delhi', 4.9, 25, ['cbse', 'icse', 'board exam', 'school']],
            [5, 'Full Stack Web Development Course', 'Learn HTML, CSS, JavaScript, React, Node.js, and MongoDB from scratch. Industry-level projects included — build an e-commerce site, social media app, and portfolio. Job interview preparation and LinkedIn profile review. 3-month intensive program.', 'Tutor', 1000, 'per_hour', 'Hyderabad', 'Telangana', 4.8, 18, ['coding', 'web development', 'programming']],
            [5, 'Python & Data Science with Machine Learning', 'Complete Python programming course followed by Pandas, NumPy, Matplotlib, Scikit-learn, and TensorFlow. Real-world projects: stock prediction, recommendation system, sentiment analysis. Certificate provided. Ideal for career changers.', 'Tutor', 1200, 'per_hour', 'Hyderabad', 'Telangana', 4.7, 12, ['python', 'data science', 'machine learning', 'ai']],

            // CLEANER SERVICES
            [6, 'Premium Full-Home Deep Cleaning', 'Thorough deep cleaning for 1BHK/2BHK/3BHK — all rooms, kitchen, bathrooms, balconies. Includes scrubbing, mopping, dusting, cobweb removal, fan cleaning, window glass cleaning, and floor polishing. Eco-friendly products. 4-6 hours service by 2-3 trained staff.', 'Cleaner', 3500, 'per_visit', 'Bangalore', 'Karnataka', 4.5, 28, ['deep cleaning', 'home', 'sanitization']],
            [6, 'Sofa, Carpet & Mattress Deep Cleaning', 'Professional steam cleaning and shampooing for sofas, carpets, curtains, and mattresses. Removes tough stains, allergens, dust mites, and odors. Fabric-specific treatment. Dry in 4-6 hours. Per-item pricing available.', 'Cleaner', 1800, 'per_job', 'Bangalore', 'Karnataka', 4.4, 15, ['sofa', 'carpet', 'upholstery']],
            [7, 'Office & Commercial Space Cleaning', 'Daily, weekly, or monthly office cleaning service. Includes desk cleaning, floor mopping, dustbin management, washroom sanitization, and pantry cleaning. Trained and verified staff. Night shift cleaning available.', 'Cleaner', 5000, 'per_visit', 'Pune', 'Maharashtra', 4.6, 10, ['office', 'commercial', 'corporate']],
            [7, 'Post-Construction & Move-in Cleaning', 'Heavy-duty cleaning after renovation or construction. Removal of cement, paint spots, adhesives, and construction dust. Complete sanitization before moving in. Also covers move-out cleaning for security deposit recovery.', 'Cleaner', 4000, 'per_job', 'Pune', 'Maharashtra', 4.5, 7, ['construction', 'move-in', 'renovation']],

            // BEAUTY & SALON
            [8, 'Bridal Makeup & Complete Styling Package', 'HD/Airbrush bridal makeup with premium MAC, Huda Beauty products. Includes hairstyling, draping assistance, jewellery setting, and touch-ups through reception. Pre-bridal facial and skin prep included. Destination weddings accepted with travel.', 'Beauty & Salon', 25000, 'per_job', 'Mumbai', 'Maharashtra', 4.9, 35, ['bridal', 'makeup', 'wedding', 'styling']],
            [8, 'Party Makeup & Hairstyling', 'Glam makeup for parties, sangeet, mehndi, cocktail, and ring ceremony. Trendy hairstyling — curls, braids, buns, open hair. Lashes and nail art add-on available. Quick 90-minute service at your doorstep.', 'Beauty & Salon', 3500, 'per_visit', 'Mumbai', 'Maharashtra', 4.8, 20, ['party', 'makeup', 'hairstyle']],
            [9, 'Complete Salon Service at Home', 'Full salon experience at your doorstep — facial (gold/diamond/charcoal), threading, waxing (full body), manicure, pedicure, head massage, and blow-dry. Premium VLCC and Lotus products. Hygiene kit for each client.', 'Beauty & Salon', 2500, 'per_visit', 'Delhi', 'Delhi', 4.7, 22, ['salon', 'facial', 'waxing', 'home service']],
            [9, 'Keratin Hair Treatment & Hair Spa', "Professional keratin straightening treatment for frizz-free, silky hair lasting 3-6 months. Also offering deep conditioning hair spa, protein treatment, and scalp therapy. L'Oreal and Schwarzkopf professional products.", 'Beauty & Salon', 4500, 'per_job', 'Delhi', 'Delhi', 4.6, 11, ['keratin', 'hair spa', 'treatment']],

            // AC REPAIR
            [10, 'AC Repair & Gas Refilling', 'Expert AC repair for split & window ACs. Covers gas refilling (R22/R32/R410A), compressor repair, PCB replacement, fan motor, capacitor, and thermostat issues. All brands — Samsung, LG, Daikin, Voltas, Blue Star, Hitachi. 90-day warranty.', 'AC Repair', 700, 'per_visit', 'Delhi', 'Delhi', 4.5, 26, ['ac repair', 'gas refill', 'compressor']],
            [10, 'AC Deep Cleaning & Annual Service', 'Comprehensive AC deep cleaning — jet wash of indoor/outdoor unit, filter cleaning, coil cleaning, drain pipe flush, and anti-bacterial treatment. Improves cooling by 30% and saves electricity. AMC plans available.', 'AC Repair', 500, 'per_visit', 'Delhi', 'Delhi', 4.6, 18, ['ac clean', 'service', 'maintenance']],
            [10, 'Split AC Installation & Relocation', 'Professional split AC installation with copper piping (up to 10ft), proper drainage, and wall mounting. AC uninstallation and relocation also available. Vrv/VRF multi-split systems for offices. Same-day installation.', 'AC Repair', 1500, 'per_job', 'Delhi', 'Delhi', 4.4, 9, ['ac installation', 'relocation']],

            // PAINTER
            [11, 'Interior Home Painting — Premium Emulsion', 'Complete interior painting with Asian Paints Royale / Berger Silk Glamour / Nerolac Excel. Includes wall putty, primer, and 2 coats. Free color consultation with Asian Paints Colour Spectra. Clean and tidy work. Per sq.ft pricing available.', 'Painter', 22, 'per_hour', 'Bangalore', 'Karnataka', 4.6, 19, ['painting', 'interior', 'asian paints']],
            [11, 'Texture Painting & Accent Wall Design', 'Designer texture finishes — Italian marble, stucco, metallic, rustic, and wood texture. Asian Paints Royale Play and Berger Silk Illusions. Transform any room with a stunning feature wall. Free 3D render preview before work starts.', 'Painter', 3500, 'per_job', 'Bangalore', 'Karnataka', 4.7, 10, ['texture', 'accent wall', 'design']],
            [11, 'Exterior Painting & Waterproofing', 'Weather-proof exterior painting using Apex Ultima, Berger Weathercoat, or Nerolac Excel Total. Includes crack filling, anti-fungal treatment, and waterproofing primer. Scaffolding and safety equipment included. 5-year warranty.', 'Painter', 18, 'per_hour', 'Bangalore', 'Karnataka', 4.5, 7, ['exterior', 'waterproofing', 'weather']],

            // MECHANIC
            [12, 'Full Car Service & Engine Tuning', 'Comprehensive car service — engine oil change (Castrol/Mobil), oil filter, air filter, spark plugs, brake inspection, coolant top-up, AC check, underbody wash, and 20-point safety inspection. All car brands. Doorstep service available.', 'Mechanic', 2500, 'per_visit', 'Mumbai', 'Maharashtra', 4.3, 16, ['car service', 'engine', 'oil change']],
            [12, 'Car Denting, Painting & Scratch Removal', 'Professional auto body repair — dent removal, scratch repair, bumper repair, full body painting, and rust treatment. PPF (Paint Protection Film) application available. Oven-baked finish. Insurance claim assistance provided.', 'Mechanic', 3000, 'per_job', 'Mumbai', 'Maharashtra', 4.2, 8, ['denting', 'painting', 'scratch']],
            [13, 'Bike & Scooter Complete Service', 'Full two-wheeler service — oil change, chain cleaning & lubing, brake adjustment, carburetor tuning, spark plug replacement, air filter cleaning, and general check-up. Royal Enfield, Honda, TVS, Bajaj, Hero, Yamaha — all brands.', 'Mechanic', 800, 'per_visit', 'Kolkata', 'West Bengal', 4.4, 12, ['bike', 'scooter', 'two-wheeler']],
            [13, 'Electric Scooter Service & Battery Check', 'Specialized service for electric scooters — Ola S1, Ather 450X, TVS iQube, Bajaj Chetak. Battery health check, controller diagnostics, brake pad replacement, tire change, and software update assistance.', 'Mechanic', 1200, 'per_visit', 'Kolkata', 'West Bengal', 4.3, 5, ['electric scooter', 'ev', 'battery']],

            // CARPENTER
            [14, 'Custom Modular Kitchen Design & Installation', 'Complete modular kitchen — base cabinets, wall cabinets, chimney hood, sink cutout, countertop, and accessories. Materials: marine plywood + laminate or acrylic finish. Soft-close hinges (Hettich/Hafele). 3D design preview. 10-year warranty on structure.', 'Carpenter', 1200, 'per_hour', 'Pune', 'Maharashtra', 4.8, 22, ['kitchen', 'modular', 'cabinet']],
            [14, 'Wardrobe & Storage Solutions', 'Custom sliding/hinged wardrobes, walk-in closets, shoe racks, and loft storage. Premium plywood with laminate, veneer, or lacquer finish. Internal organizers, LED strips, and mirror fitting included. Free design consultation.', 'Carpenter', 1000, 'per_hour', 'Pune', 'Maharashtra', 4.7, 14, ['wardrobe', 'storage', 'closet']],

            // COOK
            [15, 'Daily Home Cook — North & South Indian', 'Experienced home cook for daily breakfast, lunch, and dinner. Specializing in healthy North Indian (dal, sabzi, roti, rice, raita) and South Indian (idli, dosa, sambar, rasam) cuisine. Gujarati and Maharashtrian thalis also available. Veg & non-veg both.', 'Cook', 8000, 'per_job', 'Mumbai', 'Maharashtra', 4.8, 30, ['home cook', 'daily', 'indian food']],
            [15, 'Party & Event Catering Service', 'Catering for house parties, birthdays, poojas, kitty parties, and small weddings (10-200 guests). Multi-cuisine menu — Indian, Chinese, Continental, Chaat counter, live dosa counter. Crockery, serving staff, and setup included.', 'Cook', 350, 'per_visit', 'Mumbai', 'Maharashtra', 4.7, 18, ['catering', 'party', 'event']],

            // FITNESS TRAINER
            [16, 'Personal Fitness Training — Home Visits', 'Customized fitness program at your home or apartment gym. Covers weight loss, muscle building, strength training, and flexibility. Diet plan included (Indian cuisine friendly). Progress tracking with weekly check-ins. Equipment provided for home sessions.', 'Fitness Trainer', 1500, 'per_hour', 'Bangalore', 'Karnataka', 4.7, 20, ['fitness', 'personal training', 'weight loss']],
            [16, 'Yoga & Meditation Classes (Group/Private)', 'Traditional Hatha Yoga, Power Yoga, Ashtanga, and Pranayama. Suitable for beginners to advanced practitioners. Stress management, back pain relief, and flexibility improvement focus. Morning/evening batches. Corporate yoga workshops also offered.', 'Fitness Trainer', 800, 'per_hour', 'Bangalore', 'Karnataka', 4.8, 15, ['yoga', 'meditation', 'wellness']],

            // PEST CONTROL
            [17, 'Complete Home Pest Control Treatment', 'Comprehensive pest control for cockroaches, ants, lizards, silverfish, and spiders. Gel + spray treatment for kitchen and bathrooms. Odorless, child-safe, and pet-friendly. Single service or annual AMC (3 visits/year). 60-day guarantee.', 'Pest Control', 1200, 'per_visit', 'Hyderabad', 'Telangana', 4.5, 18, ['pest control', 'cockroach', 'home']],
            [17, 'Termite Treatment & Wood Borer Control', 'Professional anti-termite treatment for homes, offices, and furniture. Pre-construction and post-construction solutions. TERMIN-8 chemical treatment or baiting system. 5-year warranty. Also covers wood borer treatment for wooden furniture.', 'Pest Control', 5000, 'per_job', 'Hyderabad', 'Telangana', 4.4, 8, ['termite', 'wood borer', 'anti-termite']],

            // GARDENER
            [18, 'Terrace & Balcony Garden Setup', 'Complete terrace/balcony garden design and setup — soil, pots, plants, drip irrigation, vertical garden frames, and grow bags. Includes 20 seasonal plants, herbs, and flowering varieties. Organic kitchen garden option with veggies. Monthly maintenance available.', 'Gardener', 5000, 'per_job', 'Chennai', 'Tamil Nadu', 4.5, 11, ['terrace garden', 'balcony', 'plants']],
            [18, 'Lawn Maintenance & Landscaping', 'Regular lawn mowing, hedge trimming, weed removal, fertilizing, and pest spraying. Landscape design for villas and farmhouses. Artificial grass installation. Decorative stone and pebble pathways. Monthly packages from ₹2,000.', 'Gardener', 2000, 'per_visit', 'Chennai', 'Tamil Nadu', 4.3, 6, ['lawn', 'landscaping', 'maintenance']],

            // APPLIANCE REPAIR
            [19, 'Washing Machine Repair & Service', 'Front-load and top-load washing machine repair — drum issues, water leakage, spin problems, PCB repair, motor replacement, and drainage issues. Samsung, LG, Whirlpool, Bosch, IFB, Haier — all brands. Genuine spare parts with warranty.', 'Appliance Repair', 500, 'per_visit', 'Kolkata', 'West Bengal', 4.3, 14, ['washing machine', 'repair', 'appliance']],
            [19, 'Refrigerator & Microwave Repair', 'Fridge repair — gas refilling, compressor, thermostat, defrost issue, water leakage. Microwave repair — magnetron, turntable motor, door switch, touchpad issues. Same-day service for most repairs. 60-day warranty.', 'Appliance Repair', 600, 'per_visit', 'Kolkata', 'West Bengal', 4.2, 9, ['refrigerator', 'microwave', 'repair']],

            // DRIVER
            [20, 'Personal Driver — Monthly/Daily Hire', 'Reliable personal driver for daily office commute, shopping, school pickup-drop, and errands. Clean driving record. Knowledge of all Delhi-NCR routes. Available for 8-hour or 12-hour shifts. Overtime at ₹100/hr. Both manual and automatic cars.', 'Driver', 15000, 'per_job', 'Delhi', 'Delhi', 4.6, 20, ['driver', 'personal', 'monthly']],
            [20, 'Outstation & Airport Transfer Driver', 'Professional driver for outstation trips (Delhi to Jaipur, Agra, Shimla, Manali, Chandigarh etc.), airport pickup/drop (IGI Terminal 1/2/3), and long-distance travel. Night driving experience. Luggage assistance. AC sedan/SUV available.', 'Driver', 2500, 'per_visit', 'Delhi', 'Delhi', 4.7, 14, ['outstation', 'airport', 'travel']],

            // GUJARAT / AHMEDABAD SERVICES
            [21, 'Home Electrical Wiring & Repair — Ahmedabad', 'Complete home wiring for 1BHK to 4BHK. MCB panel setup, concealed wiring, fan points, light points, AC points. Using Havells/Polycab wires. Serving Satellite, Vastrapur, Prahladnagar, Bopal, SG Highway. 1-year warranty.', 'Electrician', 600, 'per_visit', 'Ahmedabad', 'Gujarat', 4.6, 22, ['wiring', 'electrical', 'ahmedabad']],
            [26, 'Fan & LED Light Installation — Gujarat', 'Ceiling fan, exhaust fan, decorative fan, and LED panel light installation. Brands: Crompton, Havells, Orient, Atomberg, Philips. Old fan removal and wiring upgrade included. Same-day service in Ahmedabad.', 'Electrician', 200, 'per_visit', 'Ahmedabad', 'Gujarat', 4.7, 15, ['fan', 'led', 'light']],

            [22, 'Bathroom Plumbing & Leak Repair — Ahmedabad', 'Expert bathroom plumbing — tap/faucet installation, shower fitting, geyser connection, commode repair, basin plumbing. Cera, Jaquar, Hindware fittings. Emergency water leak repair. Serving all Ahmedabad areas.', 'Plumber', 300, 'per_visit', 'Ahmedabad', 'Gujarat', 4.5, 18, ['plumbing', 'bathroom', 'ahmedabad']],
            [27, 'RO Water Purifier Installation & Service', 'RO/UV/UF water purifier installation, filter replacement, membrane cleaning, and AMC. Kent, Aquaguard, Livpure, Pureit. Free water TDS testing. Annual maintenance packages from ₹1,500.', 'Plumber', 350, 'per_visit', 'Ahmedabad', 'Gujarat', 4.4, 12, ['ro', 'water purifier', 'filter']],

            [23, 'Full Home Deep Cleaning — Ahmedabad', 'Complete home deep cleaning — living room, bedrooms, kitchen, bathrooms, balcony. Includes floor scrubbing, wall cleaning, fan/AC cleaning, window cleaning, and sanitization. Eco-friendly products. 2BHK/3BHK packages available.', 'Cleaner', 1200, 'per_job', 'Ahmedabad', 'Gujarat', 4.7, 25, ['deep cleaning', 'home', 'ahmedabad']],
            [30, 'Sofa, Carpet & Mattress Cleaning', 'Professional sofa shampooing, carpet deep cleaning, and mattress sanitization. Removes stains, dust mites, allergens, and pet hair. Dry cleaning for delicate fabrics. Same-day service. Serving entire Ahmedabad city.', 'Cleaner', 800, 'per_job', 'Ahmedabad', 'Gujarat', 4.6, 14, ['sofa cleaning', 'carpet', 'mattress']],

            [24, 'Daily Gujarati Thali — Home Cook', 'Authentic Gujarati home cooking — dal, kadhi, sabzi, roti, rice, papad, pickle, sweet. Pure vegetarian. Jain food available (no onion/garlic). Monthly tiffin service for families and offices. Also serves Rajasthani thali.', 'Cook', 3500, 'per_job', 'Ahmedabad', 'Gujarat', 4.9, 35, ['gujarati', 'thali', 'home cook', 'jain']],
            [28, 'Party Catering — Gujarati & Jain Food', 'Catering for house parties, birthdays, poojas, and weddings (20-50 guests package). Pure veg Gujarati and Jain menu. Famous for undhiyu, dal dhokli, fafda-jalebi, handvo, and live chaat counter. Crockery and serving included.', 'Cook', 4000, 'per_job', 'Ahmedabad', 'Gujarat', 4.8, 20, ['catering', 'party', 'gujarati']],

            [25, 'Custom Furniture & Modular Kitchen — Ahmedabad', 'Custom-made furniture — beds, dining tables, TV units, study tables, and modular kitchens. Teak, sheesham, and premium plywood. Soft-close fittings (Hettich/Hafele). 3D design visualization. Free home visit. 10-year warranty on structure.', 'Carpenter', 450, 'per_hour', 'Ahmedabad', 'Gujarat', 4.6, 19, ['furniture', 'modular kitchen', 'ahmedabad']],
            [29, 'Wardrobe & Wooden Almirah — Gujarat', 'Custom sliding and hinged wardrobes, wooden almirahs, shoe racks, and loft storage. Laminate, veneer, or lacquer finish. Internal organizers, LED strips, and mirror. Premium quality at affordable prices. All Ahmedabad areas served.', 'Carpenter', 350, 'per_hour', 'Ahmedabad', 'Gujarat', 4.5, 11, ['wardrobe', 'almirah', 'storage']],
        ];

        $services = [];
        foreach ($serviceData as [$providerIndex, $title, $description, $category, $price, $priceUnit, $city, $state, $avgRating, $totalReviews, $tags]) {
            $coords = $cities[$city];
            $services[] = Service::create([
                'provider_id' => $providers[$providerIndex]->id,
                'title' => $title,
                'description' => $description,
                'category' => $category,
                'price' => $price,
                'price_unit' => $priceUnit,
                'city' => $city,
                'state' => $state,
                'lat' => $coords['lat'],
                'lng' => $coords['lng'],
                'avg_rating' => $avgRating,
                'total_reviews' => $totalReviews,
                'is_active' => true,
                'tags' => $tags,
            ]);
        }

        // ═══════════════════════════════════════════
        //  SAMPLE BOOKINGS, PAYMENTS & REVIEWS
        // ═══════════════════════════════════════════
        $booking1 = Booking::create([
            'customer_id' => $customers[0]->id,
            'provider_id' => $providers[0]->id,
            'service_id' => $services[0]->id,
            'date' => now()->subDays(7)->toDateString(),
            'time_slot' => '10:00 AM - 12:00 PM',
            'status' => 'completed',
            'total_price' => 1500,
            'is_paid' => true,
            'notes' => 'Need full house rewiring for 2BHK flat',
            'address' => '302, Sai Apartments, Andheri West, Mumbai',
        ]);

        $booking2 = Booking::create([
            'customer_id' => $customers[1]->id,
            'provider_id' => $providers[4]->id,
            'service_id' => $services[9]->id,
            'date' => now()->subDays(3)->toDateString(),
            'time_slot' => '04:00 PM - 06:00 PM',
            'status' => 'completed',
            'total_price' => 800,
            'is_paid' => true,
            'notes' => 'JEE preparation for my daughter, Class 11',
            'address' => '45, Green Park, New Delhi',
        ]);

        Booking::create([
            'customer_id' => $customers[2]->id,
            'provider_id' => $providers[6]->id,
            'service_id' => $services[14]->id,
            'date' => now()->addDays(2)->toDateString(),
            'time_slot' => '08:00 AM - 10:00 AM',
            'status' => 'confirmed',
            'total_price' => 3500,
            'is_paid' => false,
            'notes' => 'Deep cleaning for 3BHK apartment',
            'address' => '501, Prestige Towers, Whitefield, Bangalore',
        ]);

        Booking::create([
            'customer_id' => $customers[0]->id,
            'provider_id' => $providers[8]->id,
            'service_id' => $services[19]->id,
            'date' => now()->addDays(5)->toDateString(),
            'time_slot' => '02:00 PM - 04:00 PM',
            'status' => 'pending',
            'total_price' => 3500,
            'is_paid' => false,
            'notes' => 'Party makeup for anniversary celebration',
            'address' => '1201, Hiranandani Gardens, Powai, Mumbai',
        ]);

        Payment::create([
            'booking_id' => $booking1->id,
            'customer_id' => $customers[0]->id,
            'amount' => 1500,
            'method' => 'upi',
            'status' => 'completed',
        ]);

        Payment::create([
            'booking_id' => $booking2->id,
            'customer_id' => $customers[1]->id,
            'amount' => 800,
            'method' => 'card',
            'status' => 'completed',
        ]);

        // Preserve realistic pre-seeded aggregate ratings on providers/services
        Review::withoutEvents(function () use ($customers, $providers, $services, $booking1, $booking2) {
            Review::create([
                'customer_id' => $customers[0]->id,
                'provider_id' => $providers[0]->id,
                'service_id' => $services[0]->id,
                'booking_id' => $booking1->id,
                'rating' => 5,
                'comment' => 'Rajesh did an excellent job with the rewiring. Very professional, used quality Havells wiring, and finished ahead of schedule. The switchboard placement was exactly as discussed. Highly recommended for any electrical work in Mumbai!',
            ]);

            Review::create([
                'customer_id' => $customers[1]->id,
                'provider_id' => $providers[4]->id,
                'service_id' => $services[9]->id,
                'booking_id' => $booking2->id,
                'rating' => 5,
                'comment' => "Anita ma'am is an incredible tutor! My daughter's physics concepts are so much clearer now. She explains complex JEE problems in a very simple way. The practice sheets she provides are excellent. Already seeing improvement in test scores.",
            ]);
        });
    }
}
