const path = require('path');
const dotenv = require('dotenv');
const mongoose = require('mongoose');
const User = require('../models/User');
const Hotel = require('../models/Hotel');
const Booking = require('../models/Booking');

// Load .env from server root even if invoked from another directory
dotenv.config({ path: path.resolve(__dirname, '../.env') });

const hotelsData = [
  {
    name: 'The Taj Mahal Palace',
    city: 'Mumbai',
    address: 'Apollo Bunder, Colaba, Mumbai, Maharashtra 400001',
    description:
      'An iconic sea-facing luxury landmark overlooking the Arabian Sea and Gateway of India. Features royal heritage suites, world-class fine dining, a serene poolside courtyard, and bespoke hospitality.',
    images: [
      'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=1200&q=80',
    ],
    pricePerNight: 16500,
    rating: 4.9,
    amenities: ['WiFi', 'Pool', 'AC', 'Parking', 'Breakfast', 'Spa', 'Gym', 'Restaurant'],
    roomType: 'Sea View Suite',
    maxGuests: 4,
    availableRooms: 12,
    featured: true,
  },
  {
    name: 'Surat Marriott & Riverfront Suites',
    city: 'Surat',
    address: 'Athwa Lines, Near Tapi Riverfront, Surat, Gujarat 395007',
    description:
      'Contemporary luxury overlooking the tranquil Tapi River in Surat. Ideal for business and leisure travelers with spacious executive rooms, an infinity pool, fitness studio, and authentic Gujarati & global dining.',
    images: [
      'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1611892440504-42a792e24d32?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1578683010236-d716f9a3f461?auto=format&fit=crop&w=1200&q=80',
    ],
    pricePerNight: 6200,
    rating: 4.7,
    amenities: ['WiFi', 'Pool', 'AC', 'Parking', 'Breakfast', 'Gym', 'Restaurant'],
    roomType: 'Executive Deluxe',
    maxGuests: 3,
    availableRooms: 15,
    featured: true,
  },
  {
    name: 'Taj Fort Aguada Beach Resort',
    city: 'Goa',
    address: 'Sinquerim Beach, Candolim, North Goa 403515',
    description:
      'Set along the historic ramparts of a 16th-century Portuguese fort overlooking Sinquerim Beach. Enjoy private cottages, tropical gardens, beachside cocktails, and rejuvenating Ayurvedic spa therapies.',
    images: [
      'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1571896349842-33c89424de2d?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1540541338287-41700207dee6?auto=format&fit=crop&w=1200&q=80',
    ],
    pricePerNight: 12800,
    rating: 4.8,
    amenities: ['WiFi', 'Pool', 'AC', 'Parking', 'Breakfast', 'Spa', 'Restaurant'],
    roomType: 'Ocean Cottage',
    maxGuests: 4,
    availableRooms: 10,
    featured: true,
  },
  {
    name: 'Rambagh Heritage Haveli',
    city: 'Jaipur',
    address: 'Bhawani Singh Road, Pink City, Jaipur, Rajasthan 302005',
    description:
      'Experience royal Rajasthani grandeur with hand-carved sandstone arches, lush peacock gardens, marble courtyards, and candlelit rooftop dining overlooking Jaipur.',
    images: [
      'https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1596394516093-501ba68a0ba6?auto=format&fit=crop&w=1200&q=80',
    ],
    pricePerNight: 9800,
    rating: 4.8,
    amenities: ['WiFi', 'Pool', 'AC', 'Parking', 'Breakfast', 'Spa', 'Restaurant'],
    roomType: 'Royal Heritage Room',
    maxGuests: 3,
    availableRooms: 9,
    featured: true,
  },
  {
    name: 'Lake Pichola Grand Palace',
    city: 'Udaipur',
    address: 'Pichola Lakefront, Old City, Udaipur, Rajasthan 313001',
    description:
      'Floating elegance on the shores of Lake Pichola with panoramic views of the Aravalli Hills. Features sunset boat transfers, jharokha balconies, and heated courtyard pools.',
    images: [
      'https://images.unsplash.com/photo-1564501049412-61c2a3083791?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=1200&q=80',
    ],
    pricePerNight: 14200,
    rating: 4.9,
    amenities: ['WiFi', 'Pool', 'AC', 'Breakfast', 'Spa', 'Restaurant'],
    roomType: 'Lakefront Suite',
    maxGuests: 4,
    availableRooms: 7,
    featured: true,
  },
  {
    name: 'Himalayan Cedar Retreat',
    city: 'Manali',
    address: 'Log Huts Area, Old Manali, Himachal Pradesh 175131',
    description:
      'Cozy timber-and-stone mountain sanctuary nestled among pine forests with snow-capped Himalayan views, private fireplaces, organic Himachali cuisine, and guided valley treks.',
    images: [
      'https://images.unsplash.com/photo-1518733057094-95b53143d2a7?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1595576508898-0ad5c879a061?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=1200&q=80',
    ],
    pricePerNight: 4800,
    rating: 4.6,
    amenities: ['WiFi', 'Parking', 'Breakfast', 'Restaurant'],
    roomType: 'Mountain Chalet',
    maxGuests: 4,
    availableRooms: 14,
    featured: true,
  },
  {
    name: 'The Imperial Connaught Stay',
    city: 'Delhi',
    address: 'Janpath Road, Connaught Place, New Delhi 110001',
    description:
      'Timeless colonial charm in the heart of New Delhi, steps from India Gate and metro hubs. Offers plush soundproof rooms, manicured lawns, and award-winning North Indian cuisine.',
    images: [
      'https://images.unsplash.com/photo-1566665797739-1674de7a421a?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1578683010236-d716f9a3f461?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=1200&q=80',
    ],
    pricePerNight: 11200,
    rating: 4.7,
    amenities: ['WiFi', 'Pool', 'AC', 'Parking', 'Breakfast', 'Gym', 'Spa', 'Restaurant'],
    roomType: 'Heritage Deluxe',
    maxGuests: 3,
    availableRooms: 11,
    featured: false,
  },
  {
    name: 'Dumas Coastal Breeze Hotel',
    city: 'Surat',
    address: 'Dumas Road, Piplod, Surat, Gujarat 395007',
    description:
      'Modern boutique stay on Dumas Road featuring bright minimalist rooms, high-speed workspace WiFi, rooftop cafe, and quick connectivity to Surat Airport and textile hubs.',
    images: [
      'https://images.unsplash.com/photo-1611892440504-42a792e24d32?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1584132967334-10e028bd69f7?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1566665797739-1674de7a421a?auto=format&fit=crop&w=1200&q=80',
    ],
    pricePerNight: 3200,
    rating: 4.3,
    amenities: ['WiFi', 'AC', 'Parking', 'Breakfast'],
    roomType: 'Superior Queen',
    maxGuests: 2,
    availableRooms: 18,
    featured: false,
  },
  {
    name: 'Baga Sunlit Palms Villa',
    city: 'Goa',
    address: 'Calangute-Baga Link Road, North Goa 403516',
    description:
      'Vibrant tropical boutique hotel just a 5-minute walk from Baga Beach. Includes swim-up bar access, sunny balconies, scooter rental desk, and complimentary coastal breakfast.',
    images: [
      'https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1571003123894-1f0594d2b5d9?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?auto=format&fit=crop&w=1200&q=80',
    ],
    pricePerNight: 4950,
    rating: 4.4,
    amenities: ['WiFi', 'Pool', 'AC', 'Breakfast', 'Parking'],
    roomType: 'Poolside King',
    maxGuests: 3,
    availableRooms: 16,
    featured: false,
  },
  {
    name: 'Marine Drive Urban Crest',
    city: 'Mumbai',
    address: 'Netaji Subhash Chandra Bose Road, Marine Drive, Mumbai 400020',
    description:
      'Sleek city hotel steps away from the Queen’s Necklace promenade. Designed for modern travelers with panoramic skyline windows, 24/7 dining, and express airport transfers.',
    images: [
      'https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=1200&q=80',
    ],
    pricePerNight: 7800,
    rating: 4.5,
    amenities: ['WiFi', 'AC', 'Gym', 'Breakfast', 'Restaurant'],
    roomType: 'Skyline Deluxe',
    maxGuests: 2,
    availableRooms: 10,
    featured: false,
  },
  {
    name: 'Indiranagar Garden Lofts',
    city: 'Bengaluru',
    address: '100 Feet Road, Indiranagar, Bengaluru, Karnataka 560038',
    description:
      'Green, airy urban sanctuary in Bengaluru’s trendiest neighborhood. Surrounded by craft coffee roasters and tech parks, offering ergonomic workstations and lush courtyard patios.',
    images: [
      'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=1200&q=80',
    ],
    pricePerNight: 5400,
    rating: 4.5,
    amenities: ['WiFi', 'AC', 'Parking', 'Gym', 'Breakfast'],
    roomType: 'Studio Loft',
    maxGuests: 2,
    availableRooms: 13,
    featured: false,
  },
  {
    name: 'Backwater Serenity Resort',
    city: 'Kochi',
    address: 'Fort Kochi Beach Road, Kochi, Kerala 682001',
    description:
      'Peaceful waterfront haven blending traditional Kerala architecture with modern comforts. Wake up to Chinese fishing nets at sunrise and unwind by the tranquil infinity pool.',
    images: [
      'https://images.unsplash.com/photo-1540541338287-41700207dee6?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1571896349842-33c89424de2d?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1584132967334-10e028bd69f7?auto=format&fit=crop&w=1200&q=80',
    ],
    pricePerNight: 6900,
    rating: 4.7,
    amenities: ['WiFi', 'Pool', 'AC', 'Parking', 'Breakfast', 'Spa', 'Restaurant'],
    roomType: 'Lagoon Villa',
    maxGuests: 3,
    availableRooms: 8,
    featured: false,
  },
  {
    name: 'Ganga Horizon Wellness Stay',
    city: 'Rishikesh',
    address: 'Tapovan Laxman Jhula Road, Rishikesh, Uttarakhand 249192',
    description:
      'Rejuvenating riverside retreat overlooking the sacred Ganga and Himalayan foothills. Includes morning yoga decks, sattvic dining, meditation gardens, and soothing spa rituals.',
    images: [
      'https://images.unsplash.com/photo-1596394516093-501ba68a0ba6?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1595576508898-0ad5c879a061?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1518733057094-95b53143d2a7?auto=format&fit=crop&w=1200&q=80',
    ],
    pricePerNight: 4200,
    rating: 4.6,
    amenities: ['WiFi', 'AC', 'Parking', 'Breakfast', 'Spa'],
    roomType: 'River View Room',
    maxGuests: 2,
    availableRooms: 12,
    featured: false,
  },
  {
    name: 'Hawa Mahal Budget Inn',
    city: 'Jaipur',
    address: 'MI Road, Near Panch Batti, Jaipur, Rajasthan 302001',
    description:
      'Clean, comfortable, and budget-friendly city hotel close to Hawa Mahal and Johari Bazaar. Ideal for families and backpackers seeking great value with warm hospitality.',
    images: [
      'https://images.unsplash.com/photo-1584132967334-10e028bd69f7?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1566665797739-1674de7a421a?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1611892440504-42a792e24d32?auto=format&fit=crop&w=1200&q=80',
    ],
    pricePerNight: 2499,
    rating: 4.1,
    amenities: ['WiFi', 'AC', 'Parking', 'Breakfast'],
    roomType: 'Standard Double',
    maxGuests: 3,
    availableRooms: 20,
    featured: false,
  },
];

const seedDatabase = async () => {
  try {
    const mongoUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/bookmystay';
    await mongoose.connect(mongoUri);
    console.log(`Connected to MongoDB: ${mongoUri}`);

    // Clear existing collections for a clean seed state
    await Booking.deleteMany({});
    await Hotel.deleteMany({});
    await User.deleteMany({});
    console.log('Cleared existing Bookings, Hotels, and Users');

    // Create Admin and Demo User (using User.create so pre-save password hashing runs)
    const adminUser = await User.create({
      name: 'Admin User',
      email: 'admin@bookmystay.com',
      phone: '9876543210',
      password: 'Admin@123',
      role: 'admin',
    });

    const demoUser = await User.create({
      name: 'Aarav Patel',
      email: 'user@bookmystay.com',
      phone: '9825012345',
      password: 'User@123',
      role: 'user',
    });

    const insertedHotels = await Hotel.insertMany(hotelsData);

    // Create one sample confirmed booking for the demo user so My Bookings has initial data too
    const checkIn = new Date();
    checkIn.setUTCDate(checkIn.getUTCDate() + 5);
    checkIn.setUTCHours(0, 0, 0, 0);

    const checkOut = new Date(checkIn);
    checkOut.setUTCDate(checkOut.getUTCDate() + 2);

    const sampleHotel = insertedHotels[1]; // Surat Marriott
    await Booking.create({
      user: demoUser._id,
      hotel: sampleHotel._id,
      checkIn,
      checkOut,
      guests: 2,
      rooms: 1,
      totalPrice: sampleHotel.pricePerNight * 2,
      status: 'confirmed',
    });
    await Hotel.findByIdAndUpdate(sampleHotel._id, { $inc: { availableRooms: -1 } });

    console.log(`Seeded ${insertedHotels.length} hotels successfully.`);
    console.log(`Seeded Admin: ${adminUser.email} / Admin@123`);
    console.log(`Seeded User:  ${demoUser.email} / User@123`);
    console.log('Seeded 1 sample confirmed booking for demo user.');

    await mongoose.connection.close();
    console.log('Database seeding complete!');
    process.exit(0);
  } catch (error) {
    console.error('Seeding error:', error);
    process.exit(1);
  }
};

seedDatabase();
