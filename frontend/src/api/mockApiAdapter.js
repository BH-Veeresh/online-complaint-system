const STORAGE_KEY = 'gp_cms_mock_db_v3';

const STATUS_LABELS = {
  SUBMITTED: 'Submitted',
  VERIFIED: 'Verified',
  ASSIGNED: 'Assigned',
  IN_PROGRESS: 'In Progress',
  RESOLVED: 'Resolved',
  REJECTED: 'Rejected',
};

const PENDING_STATUSES = new Set(['SUBMITTED', 'VERIFIED', 'ASSIGNED', 'IN_PROGRESS']);

function createSeedDatabase() {
  const now = Date.now();
  const daysAgo = (d) => new Date(now - d * 86400000).toISOString();

  const panchayats = [
    {
      id: 1,
      officeCode: 'GP-OFF-101',
      name: 'Rampura Gram Panchayat',
      taluk: 'Hoskote',
      district: 'Bengaluru Rural',
      address: 'Gram Panchayat Bhavan, Main Road, Rampura',
      contactPhone: '080-23451011',
      contactEmail: 'rampura.gp@gov.in',
      active: true,
    },
    {
      id: 2,
      officeCode: 'GP-OFF-102',
      name: 'Hosahalli Gram Panchayat',
      taluk: 'Nelamangala',
      district: 'Bengaluru Rural',
      address: 'Panchayat Office Complex, Temple Street, Hosahalli',
      contactPhone: '080-23451022',
      contactEmail: 'hosahalli.gp@gov.in',
      active: true,
    },
    {
      id: 3,
      officeCode: 'GP-OFF-103',
      name: 'Belur Gram Panchayat',
      taluk: 'Belur',
      district: 'Hassan',
      address: 'Panchayat Kendra, Station Road, Belur',
      contactPhone: '08177-222103',
      contactEmail: 'belur.gp@gov.in',
      active: true,
    },
    {
      id: 4,
      officeCode: 'GP-OFF-104',
      name: 'Kengeri Rural Gram Panchayat',
      taluk: 'Bengaluru South',
      district: 'Bengaluru Urban',
      address: 'Civic Seva Bhavan, Ward 1, Kengeri Rural',
      contactPhone: '080-23451044',
      contactEmail: 'kengerirural.gp@gov.in',
      active: true,
    },
    {
      id: 5,
      officeCode: 'GP-OFF-105',
      name: 'Devanahalli Gram Panchayat',
      taluk: 'Devanahalli',
      district: 'Bengaluru Rural',
      address: 'Old Fort Road, Panchayat Bhavan, Devanahalli',
      contactPhone: '080-23451055',
      contactEmail: 'devanahalli.gp@gov.in',
      active: true,
    },
  ];

  const categories = [
    { id: 1, name: 'Water Supply', description: 'Drinking water pipeline leaks, irregular supply, borewell and overhead tank issues', active: true },
    { id: 2, name: 'Roads and Infrastructure', description: 'Damaged village roads, potholes, culverts, speed breakers, and public buildings', active: true },
    { id: 3, name: 'Street Lights', description: 'Non-functional LED street lights, broken poles, and dark stretches', active: true },
    { id: 4, name: 'Drainage', description: 'Blocked storm-water drains, open drain overflow, and culvert cleaning', active: true },
    { id: 5, name: 'Sanitation', description: 'Solid waste collection, public toilet maintenance, and village cleanliness', active: true },
    { id: 6, name: 'Electricity', description: 'Transformer faults, low voltage, loose wires, and Panchayat power lines', active: true },
    { id: 7, name: 'Other', description: 'Other civic grievances falling under Gram Panchayat jurisdiction', active: true },
  ];

  const departments = [
    {
      id: 1,
      name: 'Rural Water Supply & Sanitation Dept',
      description: 'Handles drinking water pipelines, borewells, and village sanitation',
      contactEmail: 'water.sanitation@gpportal.gov.in',
      contactPhone: '080-23451001',
    },
    {
      id: 2,
      name: 'Public Works & Roads Dept',
      description: 'Maintains Gram Panchayat roads, drainage channels, and civic structures',
      contactEmail: 'pwd.roads@gpportal.gov.in',
      contactPhone: '080-23451002',
    },
    {
      id: 3,
      name: 'Rural Electrification & Street Lighting Dept',
      description: 'Manages street lights, Panchayat power connections, and electrical safety',
      contactEmail: 'electricity@gpportal.gov.in',
      contactPhone: '080-23451003',
    },
    {
      id: 4,
      name: 'General Civic Administration Dept',
      description: 'Handles general Panchayat grievances and cross-department coordination',
      contactEmail: 'admin.civic@gpportal.gov.in',
      contactPhone: '080-23451004',
    },
  ];

  const officials = [
    { id: 1, fullName: 'Ramesh Gowda', designation: 'Waterman & Pipeline Supervisor', mobileNumber: '9845011001', email: 'ramesh.gowda@gpportal.gov.in', departmentId: 1, active: true },
    { id: 2, fullName: 'Lakshmi Devi', designation: 'Sanitation Inspector', mobileNumber: '9845011002', email: 'lakshmi.devi@gpportal.gov.in', departmentId: 1, active: true },
    { id: 3, fullName: 'Suresh Kulkarni', designation: 'Junior Engineer (Civil)', mobileNumber: '9845011003', email: 'suresh.kulkarni@gpportal.gov.in', departmentId: 2, active: true },
    { id: 4, fullName: 'Manjunath Naik', designation: 'Electrical Lineman & Lighting Officer', mobileNumber: '9845011004', email: 'manjunath.naik@gpportal.gov.in', departmentId: 3, active: true },
    { id: 5, fullName: 'Kavitha Hegde', designation: 'Panchayat Secretary Assistant', mobileNumber: '9845011005', email: 'kavitha.hegde@gpportal.gov.in', departmentId: 4, active: true },
  ];

  const citizens = [
    {
      id: 1,
      fullName: 'Ananya Rao',
      mobileNumber: '9876543210',
      email: 'ananya.rao@example.com',
      password: 'Citizen@123',
      panchayatId: 1,
      villageName: 'Rampura',
      address: 'House No. 42, Near Primary School, Ward 2, Rampura',
    },
    {
      id: 2,
      fullName: 'Vikram Shetty',
      mobileNumber: '9844112233',
      email: 'vikram.shetty@example.com',
      password: 'Citizen@123',
      panchayatId: 3,
      villageName: 'Belur',
      address: 'Ward 4, Temple Street, Belur',
    },
    {
      id: 3,
      fullName: 'Meena Kumari',
      mobileNumber: '9880223344',
      email: 'meena.kumari@example.com',
      password: 'Citizen@123',
      panchayatId: 2,
      villageName: 'Hosahalli',
      address: 'Main Cross, Hosahalli',
    },
  ];

  const admins = [
    {
      id: 1,
      panchayatId: 1,
      fullName: 'Prakash Deshpande',
      username: 'admin.rampura',
      email: 'rampura.admin@gpportal.gov.in',
      password: 'Admin@123',
      designation: 'Panchayat Development Officer (PDO)',
      mobileNumber: '9845099901',
    },
    {
      id: 2,
      panchayatId: 2,
      fullName: 'Nandini Murthy',
      username: 'admin.hosahalli',
      email: 'hosahalli.admin@gpportal.gov.in',
      password: 'Admin@123',
      designation: 'Panchayat Development Officer (PDO)',
      mobileNumber: '9845099902',
    },
    {
      id: 3,
      panchayatId: 3,
      fullName: 'Harish Bhat',
      username: 'admin.belur',
      email: 'belur.admin@gpportal.gov.in',
      password: 'Admin@123',
      designation: 'Panchayat Development Officer (PDO)',
      mobileNumber: '9845099903',
    },
    {
      id: 4,
      panchayatId: 4,
      fullName: 'Sowmya Gowda',
      username: 'admin.kengeri',
      email: 'kengeri.admin@gpportal.gov.in',
      password: 'Admin@123',
      designation: 'Panchayat Development Officer (PDO)',
      mobileNumber: '9845099904',
    },
    {
      id: 5,
      panchayatId: 5,
      fullName: 'Venkatesh Rao',
      username: 'admin.devanahalli',
      email: 'devanahalli.admin@gpportal.gov.in',
      password: 'Admin@123',
      designation: 'Panchayat Development Officer (PDO)',
      mobileNumber: '9845099905',
    },
  ];

  // Complaints distributed across multiple Gram Panchayat offices for live ranking calculation
  const complaints = [
    // Rampura GP (GP-OFF-101): 4 total, 3 resolved (75%)
    {
      id: 1,
      complaintCode: 'GP-2026-0001',
      panchayatId: 1,
      citizenId: 1,
      categoryId: 1,
      title: 'Main drinking water pipeline leakage near Ward 2',
      description: 'Continuous water leakage from the main supply joint causing low pressure in Ward 2 households.',
      villageName: 'Rampura',
      locationDetails: 'Near Government Primary School Gate, Ward 2',
      imagePath: null,
      departmentId: 1,
      officialId: 1,
      status: 'RESOLVED',
      adminRemarks: 'Verified site inspection and assigned pipeline crew.',
      resolutionRemarks: 'Damaged PVC elbow joint replaced and water pressure restored across Ward 2.',
      submittedAt: daysAgo(7),
      resolvedAt: daysAgo(4),
      updatedAt: daysAgo(4),
      statusHistory: [
        { id: 1, status: 'SUBMITTED', remarks: 'Complaint registered by citizen.', updatedByRole: 'CITIZEN', updatedByName: 'Ananya Rao', changedAt: daysAgo(7) },
        { id: 2, status: 'VERIFIED', remarks: 'Location and issue verified by Rampura GP office.', updatedByRole: 'ADMIN', updatedByName: 'Prakash Deshpande', changedAt: daysAgo(6) },
        { id: 3, status: 'ASSIGNED', remarks: 'Assigned to Rural Water Supply & Sanitation Dept (Ramesh Gowda).', updatedByRole: 'ADMIN', updatedByName: 'Prakash Deshpande', changedAt: daysAgo(5) },
        { id: 4, status: 'RESOLVED', remarks: 'Pipeline repaired and pressure tested.', updatedByRole: 'ADMIN', updatedByName: 'Prakash Deshpande', changedAt: daysAgo(4) },
      ],
    },
    {
      id: 2,
      complaintCode: 'GP-2026-0002',
      panchayatId: 1,
      citizenId: 1,
      categoryId: 5,
      title: 'Irregular waste collection cart schedule in Ward 1',
      description: 'Waste collection vehicle has missed Ward 1 lane for three consecutive days.',
      villageName: 'Rampura',
      locationDetails: 'Banyan Tree Circle, Ward 1',
      imagePath: null,
      departmentId: 1,
      officialId: 2,
      status: 'RESOLVED',
      adminRemarks: 'Verified route log and notified sanitation inspector.',
      resolutionRemarks: 'Alternate collection vehicle deployed and daily schedule resumed.',
      submittedAt: daysAgo(6),
      resolvedAt: daysAgo(3),
      updatedAt: daysAgo(3),
      statusHistory: [
        { id: 5, status: 'SUBMITTED', remarks: 'Complaint submitted by citizen.', updatedByRole: 'CITIZEN', updatedByName: 'Ananya Rao', changedAt: daysAgo(6) },
        { id: 6, status: 'RESOLVED', remarks: 'Daily waste collection restored.', updatedByRole: 'ADMIN', updatedByName: 'Prakash Deshpande', changedAt: daysAgo(3) },
      ],
    },
    {
      id: 3,
      complaintCode: 'GP-2026-0003',
      panchayatId: 1,
      citizenId: 1,
      categoryId: 6,
      title: 'Loose overhead service wire near Panchayat Library',
      description: 'Low-hanging electrical cable near the library gate poses a safety hazard.',
      villageName: 'Rampura',
      locationDetails: 'Panchayat Public Library Gate, Rampura',
      imagePath: null,
      departmentId: 3,
      officialId: 4,
      status: 'RESOLVED',
      adminRemarks: 'Marked urgent electrical safety check.',
      resolutionRemarks: 'Cable re-tensioned and insulated clamp installed safely.',
      submittedAt: daysAgo(5),
      resolvedAt: daysAgo(2),
      updatedAt: daysAgo(2),
      statusHistory: [
        { id: 7, status: 'SUBMITTED', remarks: 'Complaint submitted by citizen.', updatedByRole: 'CITIZEN', updatedByName: 'Ananya Rao', changedAt: daysAgo(5) },
        { id: 8, status: 'RESOLVED', remarks: 'Insulated clamp installed and tension corrected.', updatedByRole: 'ADMIN', updatedByName: 'Prakash Deshpande', changedAt: daysAgo(2) },
      ],
    },
    {
      id: 4,
      complaintCode: 'GP-2026-0004',
      panchayatId: 1,
      citizenId: 1,
      categoryId: 3,
      title: 'Three LED street lights not working on Temple Road',
      description: 'Pole numbers 14, 15, and 16 near the village temple junction have been dark for four nights.',
      villageName: 'Rampura',
      locationDetails: 'Temple Road Junction to Bus Shelter, Ward 1',
      imagePath: null,
      departmentId: 3,
      officialId: 4,
      status: 'IN_PROGRESS',
      adminRemarks: 'Forwarded to lighting officer for driver and timer switch inspection.',
      resolutionRemarks: null,
      submittedAt: daysAgo(2),
      resolvedAt: null,
      updatedAt: daysAgo(1),
      statusHistory: [
        { id: 9, status: 'SUBMITTED', remarks: 'Complaint registered by citizen.', updatedByRole: 'CITIZEN', updatedByName: 'Ananya Rao', changedAt: daysAgo(2) },
        { id: 10, status: 'VERIFIED', remarks: 'Verified with Ward 1 representative.', updatedByRole: 'ADMIN', updatedByName: 'Prakash Deshpande', changedAt: daysAgo(1) },
        { id: 11, status: 'IN_PROGRESS', remarks: 'Replacement LED fixtures issued from store.', updatedByRole: 'ADMIN', updatedByName: 'Prakash Deshpande', changedAt: daysAgo(1) },
      ],
    },

    // Belur GP (GP-OFF-103): 4 total, 4 resolved (100%)
    {
      id: 5,
      complaintCode: 'GP-2026-0005',
      panchayatId: 3,
      citizenId: 2,
      categoryId: 1,
      title: 'Borewell motor starter fault in Ward 4',
      description: 'Community borewell starter tripped and stopped water supply to 25 houses.',
      villageName: 'Belur',
      locationDetails: 'Ward 4 Cross, Belur',
      imagePath: null,
      departmentId: 1,
      officialId: 1,
      status: 'RESOLVED',
      adminRemarks: 'Assigned technician immediately.',
      resolutionRemarks: 'Starter relay replaced and borewell operational.',
      submittedAt: daysAgo(8),
      resolvedAt: daysAgo(6),
      updatedAt: daysAgo(6),
      statusHistory: [
        { id: 12, status: 'SUBMITTED', remarks: 'Submitted by citizen.', updatedByRole: 'CITIZEN', updatedByName: 'Vikram Shetty', changedAt: daysAgo(8) },
        { id: 13, status: 'RESOLVED', remarks: 'Starter relay replaced.', updatedByRole: 'ADMIN', updatedByName: 'Prakash Deshpande', changedAt: daysAgo(6) },
      ],
    },
    {
      id: 6,
      complaintCode: 'GP-2026-0006',
      panchayatId: 3,
      citizenId: 2,
      categoryId: 3,
      title: 'Street light timer malfunction near Bus Stand',
      description: 'Street lights remain off during early evening hours.',
      villageName: 'Belur',
      locationDetails: 'KSRTC Bus Stand Road, Belur',
      imagePath: null,
      departmentId: 3,
      officialId: 4,
      status: 'RESOLVED',
      adminRemarks: 'Timer switch inspection scheduled.',
      resolutionRemarks: 'Automatic dusk-to-dawn timer replaced.',
      submittedAt: daysAgo(6),
      resolvedAt: daysAgo(4),
      updatedAt: daysAgo(4),
      statusHistory: [
        { id: 14, status: 'SUBMITTED', remarks: 'Submitted by citizen.', updatedByRole: 'CITIZEN', updatedByName: 'Vikram Shetty', changedAt: daysAgo(6) },
        { id: 15, status: 'RESOLVED', remarks: 'Timer replaced and tested.', updatedByRole: 'ADMIN', updatedByName: 'Prakash Deshpande', changedAt: daysAgo(4) },
      ],
    },
    {
      id: 7,
      complaintCode: 'GP-2026-0007',
      panchayatId: 3,
      citizenId: 2,
      categoryId: 4,
      title: 'Culvert silt clearing near Market Lane',
      description: 'Drain silt accumulation causing slow runoff after evening showers.',
      villageName: 'Belur',
      locationDetails: 'Weekly Market Lane, Belur',
      imagePath: null,
      departmentId: 2,
      officialId: 3,
      status: 'RESOLVED',
      adminRemarks: 'Desilting team assigned.',
      resolutionRemarks: 'Culvert cleared and silt carted away.',
      submittedAt: daysAgo(5),
      resolvedAt: daysAgo(3),
      updatedAt: daysAgo(3),
      statusHistory: [
        { id: 16, status: 'SUBMITTED', remarks: 'Submitted by citizen.', updatedByRole: 'CITIZEN', updatedByName: 'Vikram Shetty', changedAt: daysAgo(5) },
        { id: 17, status: 'RESOLVED', remarks: 'Culvert cleaned.', updatedByRole: 'ADMIN', updatedByName: 'Prakash Deshpande', changedAt: daysAgo(3) },
      ],
    },
    {
      id: 8,
      complaintCode: 'GP-2026-0008',
      panchayatId: 3,
      citizenId: 2,
      categoryId: 2,
      title: 'Repair broken speed breaker near School',
      description: 'Damaged concrete speed breaker creating uneven road surface.',
      villageName: 'Belur',
      locationDetails: 'High School Approach Road, Belur',
      imagePath: null,
      departmentId: 2,
      officialId: 3,
      status: 'RESOLVED',
      adminRemarks: 'Road crew dispatched.',
      resolutionRemarks: 'Speed breaker resurfaced with reflective paint.',
      submittedAt: daysAgo(4),
      resolvedAt: daysAgo(1),
      updatedAt: daysAgo(1),
      statusHistory: [
        { id: 18, status: 'SUBMITTED', remarks: 'Submitted by citizen.', updatedByRole: 'CITIZEN', updatedByName: 'Vikram Shetty', changedAt: daysAgo(4) },
        { id: 19, status: 'RESOLVED', remarks: 'Resurfaced and painted.', updatedByRole: 'ADMIN', updatedByName: 'Prakash Deshpande', changedAt: daysAgo(1) },
      ],
    },

    // Devanahalli GP (GP-OFF-105): 2 total, 1 resolved (50%)
    {
      id: 9,
      complaintCode: 'GP-2026-0009',
      panchayatId: 5,
      citizenId: 3,
      categoryId: 1,
      title: 'Overhead tank valve leak',
      description: 'Water dripping continuously from main gate valve.',
      villageName: 'Devanahalli',
      locationDetails: 'Old Fort Tank Road, Devanahalli',
      imagePath: null,
      departmentId: 1,
      officialId: 1,
      status: 'RESOLVED',
      adminRemarks: 'Valve gasket replacement approved.',
      resolutionRemarks: 'Gasket replaced and leak stopped.',
      submittedAt: daysAgo(4),
      resolvedAt: daysAgo(2),
      updatedAt: daysAgo(2),
      statusHistory: [
        { id: 20, status: 'SUBMITTED', remarks: 'Submitted by citizen.', updatedByRole: 'CITIZEN', updatedByName: 'Meena Kumari', changedAt: daysAgo(4) },
        { id: 21, status: 'RESOLVED', remarks: 'Valve gasket replaced.', updatedByRole: 'ADMIN', updatedByName: 'Prakash Deshpande', changedAt: daysAgo(2) },
      ],
    },
    {
      id: 10,
      complaintCode: 'GP-2026-0010',
      panchayatId: 5,
      citizenId: 3,
      categoryId: 2,
      title: 'Pothole patching near Cooperative Bank',
      description: 'Multiple potholes near bank entrance affecting two-wheelers.',
      villageName: 'Devanahalli',
      locationDetails: 'Cooperative Bank Junction, Devanahalli',
      imagePath: null,
      departmentId: 2,
      officialId: 3,
      status: 'IN_PROGRESS',
      adminRemarks: 'Material estimation completed.',
      resolutionRemarks: null,
      submittedAt: daysAgo(1),
      resolvedAt: null,
      updatedAt: daysAgo(0),
      statusHistory: [
        { id: 22, status: 'SUBMITTED', remarks: 'Submitted by citizen.', updatedByRole: 'CITIZEN', updatedByName: 'Meena Kumari', changedAt: daysAgo(1) },
        { id: 23, status: 'IN_PROGRESS', remarks: 'Cold-mix patching underway.', updatedByRole: 'ADMIN', updatedByName: 'Prakash Deshpande', changedAt: daysAgo(0) },
      ],
    },

    // Hosahalli GP (GP-OFF-102): 3 total, 1 resolved (33.3%)
    {
      id: 11,
      complaintCode: 'GP-2026-0011',
      panchayatId: 2,
      citizenId: 3,
      categoryId: 5,
      title: 'Public park bin overflow near Panchayat office',
      description: 'Dustbins need more frequent emptying during weekend market.',
      villageName: 'Hosahalli',
      locationDetails: 'Panchayat Park Gate, Hosahalli',
      imagePath: null,
      departmentId: 1,
      officialId: 2,
      status: 'RESOLVED',
      adminRemarks: 'Extra clearance added.',
      resolutionRemarks: 'Bins cleared and additional bin installed.',
      submittedAt: daysAgo(5),
      resolvedAt: daysAgo(3),
      updatedAt: daysAgo(3),
      statusHistory: [
        { id: 24, status: 'SUBMITTED', remarks: 'Submitted by citizen.', updatedByRole: 'CITIZEN', updatedByName: 'Meena Kumari', changedAt: daysAgo(5) },
        { id: 25, status: 'RESOLVED', remarks: 'Additional bin installed.', updatedByRole: 'ADMIN', updatedByName: 'Prakash Deshpande', changedAt: daysAgo(3) },
      ],
    },
    {
      id: 12,
      complaintCode: 'GP-2026-0012',
      panchayatId: 2,
      citizenId: 3,
      categoryId: 4,
      title: 'Storm-water drain blocked near Dairy Booth',
      description: 'Silt and plastic debris have blocked the open side drain, causing rainwater stagnation.',
      villageName: 'Hosahalli',
      locationDetails: 'Opposite Milk Producers Cooperative Society, Hosahalli',
      imagePath: null,
      departmentId: 2,
      officialId: 3,
      status: 'ASSIGNED',
      adminRemarks: 'Verified and assigned to Public Works & Roads Dept for desilting.',
      resolutionRemarks: null,
      submittedAt: daysAgo(2),
      resolvedAt: null,
      updatedAt: daysAgo(1),
      statusHistory: [
        { id: 26, status: 'SUBMITTED', remarks: 'Submitted by citizen.', updatedByRole: 'CITIZEN', updatedByName: 'Meena Kumari', changedAt: daysAgo(2) },
        { id: 27, status: 'ASSIGNED', remarks: 'Assigned to Suresh Kulkarni.', updatedByRole: 'ADMIN', updatedByName: 'Prakash Deshpande', changedAt: daysAgo(1) },
      ],
    },
    {
      id: 13,
      complaintCode: 'GP-2026-0013',
      panchayatId: 2,
      citizenId: 3,
      categoryId: 2,
      title: 'Deep potholes near Anganwadi approach road',
      description: 'Heavy tractor movement damaged the gravel approach road.',
      villageName: 'Hosahalli',
      locationDetails: 'Anganwadi Center Road, Ward 3, Hosahalli',
      imagePath: null,
      departmentId: null,
      officialId: null,
      status: 'SUBMITTED',
      adminRemarks: null,
      resolutionRemarks: null,
      submittedAt: daysAgo(0),
      resolvedAt: null,
      updatedAt: daysAgo(0),
      statusHistory: [
        { id: 28, status: 'SUBMITTED', remarks: 'Submitted by citizen.', updatedByRole: 'CITIZEN', updatedByName: 'Meena Kumari', changedAt: daysAgo(0) },
      ],
    },

    // Kengeri Rural GP (GP-OFF-104): 2 total, 0 resolved (0%)
    {
      id: 14,
      complaintCode: 'GP-2026-0014',
      panchayatId: 4,
      citizenId: 2,
      categoryId: 4,
      title: 'Blocked roadside drainage culvert near Ward 2',
      description: 'Water accumulates on road edge during rain.',
      villageName: 'Kengeri Rural',
      locationDetails: 'Ward 2 Circle, Kengeri Rural',
      imagePath: null,
      departmentId: 2,
      officialId: 3,
      status: 'VERIFIED',
      adminRemarks: 'Site inspected and queued for JCB clearance.',
      resolutionRemarks: null,
      submittedAt: daysAgo(2),
      resolvedAt: null,
      updatedAt: daysAgo(1),
      statusHistory: [
        { id: 29, status: 'SUBMITTED', remarks: 'Submitted by citizen.', updatedByRole: 'CITIZEN', updatedByName: 'Vikram Shetty', changedAt: daysAgo(2) },
        { id: 30, status: 'VERIFIED', remarks: 'Site inspected.', updatedByRole: 'ADMIN', updatedByName: 'Prakash Deshpande', changedAt: daysAgo(1) },
      ],
    },
    {
      id: 15,
      complaintCode: 'GP-2026-0015',
      panchayatId: 4,
      citizenId: 2,
      categoryId: 6,
      title: 'Low voltage fluctuation near Pump House',
      description: 'Frequent tripping of village pump motor during morning hours.',
      villageName: 'Kengeri Rural',
      locationDetails: 'Pump House Lane, Kengeri Rural',
      imagePath: null,
      departmentId: null,
      officialId: null,
      status: 'SUBMITTED',
      adminRemarks: null,
      resolutionRemarks: null,
      submittedAt: daysAgo(0),
      resolvedAt: null,
      updatedAt: daysAgo(0),
      statusHistory: [
        { id: 31, status: 'SUBMITTED', remarks: 'Submitted by citizen.', updatedByRole: 'CITIZEN', updatedByName: 'Vikram Shetty', changedAt: daysAgo(0) },
      ],
    },
  ];

  const feedbacks = [
    {
      id: 1,
      complaintId: 1,
      complaintCode: 'GP-2026-0001',
      citizenId: 1,
      citizenName: 'Ananya Rao',
      rating: 5,
      message: 'Prompt action by the Rampura Gram Panchayat water supply team. Leakage was fixed quickly.',
      createdAt: daysAgo(3),
    },
    {
      id: 2,
      complaintId: 5,
      complaintCode: 'GP-2026-0005',
      citizenId: 2,
      citizenName: 'Vikram Shetty',
      rating: 5,
      message: 'Belur Gram Panchayat resolved our Ward 4 borewell issue rapidly. Very responsive team.',
      createdAt: daysAgo(5),
    },
  ];

  return { panchayats, categories, departments, officials, citizens, admins, complaints, feedbacks };
}

function loadDb() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      const seeded = createSeedDatabase();
      if (!Array.isArray(parsed.admins) || parsed.admins.length === 0) {
        parsed.admins = seeded.admins;
        saveDb(parsed);
      } else {
        let changed = false;
        seeded.admins.forEach((defAdmin) => {
          if (!parsed.admins.some((a) => a.username.toLowerCase() === defAdmin.username.toLowerCase())) {
            parsed.admins.push(defAdmin);
            changed = true;
          }
        });
        if (changed) saveDb(parsed);
      }
      return parsed;
    }
  } catch {
    // Fallback to fresh seed if localStorage is unavailable or corrupted
  }
  const seeded = createSeedDatabase();
  saveDb(seeded);
  return seeded;
}

function saveDb(db) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
}

function makeError(config, status, message) {
  const err = new Error(message);
  err.response = {
    status,
    data: { status, message },
    config,
  };
  return Promise.reject(err);
}

function makeResponse(config, data, status = 200) {
  return Promise.resolve({
    data,
    status,
    statusText: status === 201 ? 'Created' : 'OK',
    headers: {},
    config,
  });
}

function getAuthUser(config, db) {
  const headers = config.headers || {};
  const authHeader =
    (typeof headers.get === 'function'
      ? headers.get('Authorization') || headers.get('authorization')
      : '') ||
    headers.Authorization ||
    headers.authorization ||
    '';
  if (typeof authHeader !== 'string' || !authHeader.startsWith('Bearer ')) return null;
  const token = authHeader.slice(7).trim();
  const parts = token.split(':');
  if (parts.length < 3 || parts[0] !== 'mock-jwt') return null;
  const [, role, idStr, panchayatIdStr] = parts;
  const id = Number(idStr);
  if (role === 'CITIZEN') {
    const citizen = db.citizens.find((c) => c.id === id);
    return citizen ? { role: 'CITIZEN', id: citizen.id, fullName: citizen.fullName, email: citizen.email } : null;
  }
  if (role === 'ADMIN') {
    const admin = db.admins.find((a) => a.id === id);
    if (!admin) return null;
    const effectivePanchayatId = panchayatIdStr ? Number(panchayatIdStr) : admin.panchayatId;
    return {
      role: 'ADMIN',
      id: admin.id,
      panchayatId: effectivePanchayatId,
      fullName: admin.fullName,
      email: admin.email,
    };
  }
  return null;
}

function parseBody(data) {
  if (!data) return {};
  if (typeof data === 'string') {
    try {
      return JSON.parse(data);
    } catch {
      return {};
    }
  }
  return data;
}

function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error('Failed to read image file.'));
    reader.readAsDataURL(file);
  });
}

function toSummary(c, db) {
  const citizen = db.citizens.find((u) => u.id === c.citizenId);
  const category = db.categories.find((cat) => cat.id === c.categoryId);
  const panchayat = db.panchayats.find((p) => p.id === c.panchayatId);
  const dept = c.departmentId ? db.departments.find((d) => d.id === c.departmentId) : null;
  const official = c.officialId ? db.officials.find((o) => o.id === c.officialId) : null;
  return {
    id: c.id,
    complaintCode: c.complaintCode,
    panchayatId: c.panchayatId,
    panchayatCode: panchayat?.officeCode || 'GP-OFF-101',
    panchayatName: panchayat?.name || 'Gram Panchayat Office',
    title: c.title,
    categoryName: category?.name || 'Other',
    villageName: c.villageName,
    locationDetails: c.locationDetails,
    citizenName: citizen?.fullName || 'Citizen',
    citizenMobile: citizen?.mobileNumber || '',
    departmentName: dept?.name || null,
    officialName: official?.fullName || null,
    status: c.status,
    statusLabel: STATUS_LABELS[c.status] || c.status,
    hasImage: Boolean(c.imagePath),
    submittedAt: c.submittedAt,
    resolvedAt: c.resolvedAt,
  };
}

function toDetail(c, db) {
  const citizen = db.citizens.find((u) => u.id === c.citizenId);
  const category = db.categories.find((cat) => cat.id === c.categoryId);
  const panchayat = db.panchayats.find((p) => p.id === c.panchayatId);
  const dept = c.departmentId ? db.departments.find((d) => d.id === c.departmentId) : null;
  const official = c.officialId ? db.officials.find((o) => o.id === c.officialId) : null;
  const fb = db.feedbacks.find((f) => f.complaintId === c.id) || null;

  return {
    id: c.id,
    complaintCode: c.complaintCode,
    panchayatId: c.panchayatId,
    panchayatCode: panchayat?.officeCode || 'GP-OFF-101',
    panchayatName: panchayat?.name || 'Gram Panchayat Office',
    panchayatTaluk: panchayat?.taluk || '',
    panchayatDistrict: panchayat?.district || '',
    categoryId: c.categoryId,
    categoryName: category?.name || 'Other',
    title: c.title,
    description: c.description,
    villageName: c.villageName,
    locationDetails: c.locationDetails,
    imagePath: c.imagePath,
    resolvedImagePath: c.resolvedImagePath || null,
    citizenId: c.citizenId,
    citizenName: citizen?.fullName || 'Citizen',
    citizenMobile: citizen?.mobileNumber || '',
    citizenEmail: citizen?.email || '',
    departmentId: c.departmentId,
    departmentName: dept?.name || null,
    officialId: c.officialId,
    officialName: official?.fullName || null,
    officialDesignation: official?.designation || null,
    officialMobile: official?.mobileNumber || null,
    status: c.status,
    statusLabel: STATUS_LABELS[c.status] || c.status,
    adminRemarks: c.adminRemarks,
    resolutionRemarks: c.resolutionRemarks,
    submittedAt: c.submittedAt,
    resolvedAt: c.resolvedAt,
    updatedAt: c.updatedAt,
    statusHistory: (c.statusHistory || []).map((h) => ({
      ...h,
      statusLabel: STATUS_LABELS[h.status] || h.status,
    })),
    feedback: fb,
  };
}

function computeStats(list) {
  return {
    totalComplaints: list.length,
    newComplaints: list.filter((c) => c.status === 'SUBMITTED').length,
    pendingComplaints: list.filter((c) => PENDING_STATUSES.has(c.status)).length,
    inProgressComplaints: list.filter((c) => c.status === 'IN_PROGRESS').length,
    resolvedComplaints: list.filter((c) => c.status === 'RESOLVED').length,
    rejectedComplaints: list.filter((c) => c.status === 'REJECTED').length,
  };
}

function computePanchayatRankings(db) {
  const ranked = db.panchayats
    .filter((p) => p.active !== false)
    .map((p) => {
      const officeComplaints = db.complaints.filter((c) => c.panchayatId === p.id);
      const total = officeComplaints.length;
      const resolved = officeComplaints.filter((c) => c.status === 'RESOLVED').length;
      const pending = officeComplaints.filter((c) => PENDING_STATUSES.has(c.status)).length;
      const rejected = officeComplaints.filter((c) => c.status === 'REJECTED').length;
      const resolutionPercentage = total > 0 ? Math.round((resolved / total) * 1000) / 10 : 0;

      return {
        id: p.id,
        officeCode: p.officeCode,
        name: p.name,
        taluk: p.taluk,
        district: p.district,
        contactPhone: p.contactPhone,
        contactEmail: p.contactEmail,
        totalComplaints: total,
        resolvedComplaints: resolved,
        pendingComplaints: pending,
        rejectedComplaints: rejected,
        resolutionPercentage,
      };
    })
    .sort((a, b) => {
      if (b.resolutionPercentage !== a.resolutionPercentage) {
        return b.resolutionPercentage - a.resolutionPercentage;
      }
      if (b.resolvedComplaints !== a.resolvedComplaints) {
        return b.resolvedComplaints - a.resolvedComplaints;
      }
      if (b.totalComplaints !== a.totalComplaints) {
        return b.totalComplaints - a.totalComplaints;
      }
      return a.name.localeCompare(b.name);
    })
    .map((item, idx) => ({
      rank: idx + 1,
      ...item,
    }));

  return ranked;
}

function ensureNotificationsArray(db) {
  if (!Array.isArray(db.notifications)) {
    db.notifications = [];
  }
  return db.notifications;
}

export async function mockApiAdapter(config) {
  const db = loadDb();
  ensureNotificationsArray(db);
  const method = (config.method || 'get').toLowerCase();
  const rawUrl = config.url || '';
  const path = rawUrl.startsWith('/api') ? rawUrl.slice(4) : rawUrl;
  const cleanPath = path.split('?')[0];

  if (method === 'get' && !cleanPath.startsWith('/public/check-')) {
    await new Promise((resolve) => setTimeout(resolve, 180));
  }

  // ---------------- AUTH ----------------
  if (method === 'post' && cleanPath === '/auth/citizen/register') {
    const body = parseBody(config.data);
    const email = (body.email || '').trim().toLowerCase();
    const mobile = (body.mobileNumber || '').trim();
    const panchayat = db.panchayats.find((p) => p.id === Number(body.panchayatId));
    if (!panchayat) {
      return makeError(config, 400, 'Please select your Gram Panchayat office.');
    }
    if (db.citizens.some((c) => c.email.toLowerCase() === email)) {
      return makeError(config, 409, 'This email address is already registered. Please go to Login.');
    }
    if (db.citizens.some((c) => c.mobileNumber === mobile)) {
      return makeError(config, 409, 'This mobile number is already registered. Please go to Login.');
    }
    const nextId = db.citizens.reduce((max, c) => Math.max(max, c.id), 0) + 1;
    const citizen = {
      id: nextId,
      fullName: (body.fullName || '').trim(),
      mobileNumber: mobile,
      email,
      password: body.password,
      panchayatId: panchayat.id,
      villageName: (body.villageName || '').trim(),
      address: (body.address || '').trim(),
    };
    db.citizens.push(citizen);
    saveDb(db);
    return makeResponse(config, {
      token: `mock-jwt:CITIZEN:${citizen.id}`,
      id: citizen.id,
      fullName: citizen.fullName,
      email: citizen.email,
      panchayatId: panchayat.id,
      panchayatCode: panchayat.officeCode,
      panchayatName: panchayat.name,
      villageName: citizen.villageName,
      designation: null,
      role: 'CITIZEN',
    }, 201);
  }

  if (method === 'post' && cleanPath === '/auth/citizen/login') {
    const body = parseBody(config.data);
    const identifier = (body.identifier || '').trim().toLowerCase();
    const submittedPassword = (body.password || '').trim();
    const citizen = db.citizens.find(
      (c) => c.email.toLowerCase() === identifier || c.mobileNumber === identifier
    );
    if (!citizen) {
      return makeError(config, 401, 'Incorrect email address or mobile number.');
    }
    if (citizen.password !== submittedPassword) {
      return makeError(config, 401, 'Incorrect password.');
    }
    const panchayat = db.panchayats.find((p) => p.id === citizen.panchayatId) || db.panchayats[0];
    return makeResponse(config, {
      token: `mock-jwt:CITIZEN:${citizen.id}`,
      id: citizen.id,
      fullName: citizen.fullName,
      email: citizen.email,
      panchayatId: panchayat?.id || null,
      panchayatCode: panchayat?.officeCode || null,
      panchayatName: panchayat?.name || null,
      villageName: citizen.villageName,
      designation: null,
      role: 'CITIZEN',
    });
  }

  if (method === 'post' && cleanPath === '/auth/admin/login') {
    const body = parseBody(config.data);
    const selectedPanchayatId = Number(body.panchayatId);
    const selectedPanchayat = db.panchayats.find((p) => p.id === selectedPanchayatId);
    if (!selectedPanchayat) {
      return makeError(config, 400, 'Please select your Gram Panchayat office.');
    }

    const identifier = (body.identifier || '').trim().toLowerCase();
    const submittedPassword = (body.password || '').trim();
    const admin = db.admins.find((a) => {
      const matchesPrimary =
        a.username.toLowerCase() === identifier || a.email.toLowerCase() === identifier;
      const matchesDefaultRampuraAlias =
        a.panchayatId === 1 && (identifier === 'admin' || identifier === 'pdo.admin@gpportal.gov.in');
      return matchesPrimary || matchesDefaultRampuraAlias;
    });
    if (!admin) {
      return makeError(config, 401, 'Incorrect username or official email.');
    }
    if (admin.password !== submittedPassword) {
      return makeError(config, 401, 'Incorrect password.');
    }

    if (admin.panchayatId !== selectedPanchayat.id) {
      return makeError(
        config,
        403,
        'Selected Gram Panchayat office is incorrect for this account.'
      );
    }

    return makeResponse(config, {
      token: `mock-jwt:ADMIN:${admin.id}:${selectedPanchayat.id}`,
      id: admin.id,
      fullName: admin.fullName,
      email: admin.email,
      panchayatId: selectedPanchayat.id,
      panchayatCode: selectedPanchayat.officeCode,
      panchayatName: selectedPanchayat.name,
      villageName: null,
      designation: admin.designation,
      role: 'ADMIN',
    });
  }

  if (method === 'post' && cleanPath === '/auth/admin/register') {
    const body = parseBody(config.data);
    const fullName = (body.fullName || '').trim();
    const designation = (body.designation || '').trim();
    const mobileNumber = (body.mobileNumber || '').trim();
    const username = (body.username || '').trim();
    const email = (body.email || '').trim().toLowerCase();
    const password = (body.password || '').trim();
    const officeMode = body.officeMode === 'existing' ? 'existing' : 'new';

    if (fullName.length < 2 || designation.length < 2) {
      return makeError(config, 400, 'Full name and designation are required.');
    }
    if (!/^[6-9]\d{9}$/.test(mobileNumber)) {
      return makeError(config, 400, 'Enter a valid 10-digit Indian mobile number.');
    }
    if (username.length < 3) {
      return makeError(config, 400, 'Username must be at least 3 characters.');
    }
    if (!email || !email.includes('@')) {
      return makeError(config, 400, 'Enter a valid official email address.');
    }
    if (password.length < 6) {
      return makeError(config, 400, 'Password must be at least 6 characters.');
    }
    if (db.admins.some((a) => a.username.toLowerCase() === username.toLowerCase() || (a.panchayatId === 1 && username.toLowerCase() === 'admin'))) {
      return makeError(config, 409, 'This admin username already exists for another Gram Panchayat office. Please go to Admin Login.');
    }
    if (
      db.admins.some((a) => a.email.toLowerCase() === email) ||
      db.panchayats.some((p) => (p.contactEmail || '').toLowerCase() === email)
    ) {
      return makeError(config, 409, 'This official email already exists for another Gram Panchayat office. Please go to Admin Login.');
    }
    if (
      db.admins.some((a) => a.mobileNumber === mobileNumber) ||
      db.panchayats.some((p) => (p.contactPhone || '').trim() === mobileNumber)
    ) {
      return makeError(config, 409, 'This mobile number already exists for another Gram Panchayat office.');
    }

    let targetPanchayat = null;
    if (officeMode === 'existing') {
      targetPanchayat = db.panchayats.find((p) => p.id === Number(body.panchayatId));
      if (!targetPanchayat) {
        return makeError(config, 400, 'Please select a valid Gram Panchayat office.');
      }
      if (db.admins.some((a) => a.panchayatId === targetPanchayat.id)) {
        return makeError(
          config,
          409,
          `${targetPanchayat.name} (${targetPanchayat.officeCode}) already has a registered admin login. Only one login account is allowed per Gram Panchayat office.`
        );
      }
    } else {
      const officeCode = (body.officeCode || '').trim().toUpperCase();
      const officeName = (body.officeName || '').trim();
      const taluk = (body.taluk || '').trim();
      const district = (body.district || '').trim();
      const address = (body.officeAddress || '').trim();
      if (!officeCode || !officeName || !taluk || !district || !address) {
        return makeError(
          config,
          400,
          'Please enter Unique Office ID, Office Name, Taluk, District, and Office Address.'
        );
      }
      if (!/^GP-OFF-\d+$/.test(officeCode)) {
        return makeError(
          config,
          400,
          'Unique Office ID must use the GP-OFF- prefix followed by digits (e.g., GP-OFF-106).'
        );
      }
      if (db.panchayats.some((p) => p.officeCode.toLowerCase() === officeCode.toLowerCase())) {
        return makeError(
          config,
          409,
          `Office ID '${officeCode}' already exists for another Gram Panchayat office.`
        );
      }
      if (db.panchayats.some((p) => p.name.toLowerCase() === officeName.toLowerCase())) {
        return makeError(config, 409, 'A Gram Panchayat office with this name already exists.');
      }
      if (db.panchayats.some((p) => (p.address || '').trim().toLowerCase() === address.toLowerCase())) {
        return makeError(config, 409, 'This office address already exists for another Gram Panchayat office.');
      }

      targetPanchayat = {
        id: db.panchayats.reduce((max, p) => Math.max(max, p.id), 0) + 1,
        officeCode,
        name: officeName,
        taluk,
        district,
        address,
        contactPhone: mobileNumber,
        contactEmail: email,
        active: true,
      };
      db.panchayats.push(targetPanchayat);
    }

    const newAdmin = {
      id: db.admins.reduce((max, a) => Math.max(max, a.id), 0) + 1,
      panchayatId: targetPanchayat.id,
      fullName,
      username,
      email,
      password,
      designation,
      mobileNumber,
    };
    db.admins.push(newAdmin);
    saveDb(db);

    return makeResponse(
      config,
      {
        token: `mock-jwt:ADMIN:${newAdmin.id}:${targetPanchayat.id}`,
        id: newAdmin.id,
        fullName: newAdmin.fullName,
        email: newAdmin.email,
        panchayatId: targetPanchayat.id,
        panchayatCode: targetPanchayat.officeCode,
        panchayatName: targetPanchayat.name,
        villageName: null,
        designation: newAdmin.designation,
        role: 'ADMIN',
      },
      201
    );
  }

  // ---------------- PUBLIC ----------------
  if (method === 'get' && cleanPath === '/public/panchayats') {
    return makeResponse(
      config,
      db.panchayats
        .filter((p) => p.active !== false)
        .map((p) => ({
          ...p,
          hasAdmin: db.admins.some((a) => a.panchayatId === p.id),
        }))
    );
  }

  if (method === 'get' && cleanPath === '/public/check-citizen') {
    const email = (config.params?.email || '').trim().toLowerCase();
    const mobile = (config.params?.mobileNumber || '').trim();
    return makeResponse(config, {
      emailExists: Boolean(email && db.citizens.some((c) => c.email.toLowerCase() === email)),
      mobileExists: Boolean(mobile && db.citizens.some((c) => c.mobileNumber === mobile)),
    });
  }

  if (method === 'get' && cleanPath === '/public/check-admin') {
    const username = (config.params?.username || '').trim().toLowerCase();
    const email = (config.params?.email || '').trim().toLowerCase();
    const mobile = (config.params?.mobileNumber || '').trim();
    const panchayatId = config.params?.panchayatId ? Number(config.params.panchayatId) : null;
    const officeAddress = (config.params?.officeAddress || '').trim().toLowerCase();

    return makeResponse(config, {
      usernameExists: Boolean(
        username &&
          db.admins.some(
            (a) =>
              a.username.toLowerCase() === username ||
              (a.panchayatId === 1 && username === 'admin')
          )
      ),
      emailExists: Boolean(
        email &&
          (db.admins.some((a) => a.email.toLowerCase() === email) ||
            db.panchayats.some((p) => (p.contactEmail || '').toLowerCase() === email))
      ),
      mobileExists: Boolean(
        mobile &&
          (db.admins.some((a) => a.mobileNumber === mobile) ||
            db.panchayats.some((p) => (p.contactPhone || '').trim() === mobile))
      ),
      officeHasAdmin: Boolean(panchayatId && db.admins.some((a) => a.panchayatId === panchayatId)),
      officeAddressExists: Boolean(
        officeAddress &&
          db.panchayats.some((p) => (p.address || '').trim().toLowerCase() === officeAddress)
      ),
    });
  }

  if (method === 'get' && cleanPath === '/public/panchayats/rankings') {
    return makeResponse(config, computePanchayatRankings(db));
  }

  if (method === 'get' && cleanPath === '/public/categories') {
    return makeResponse(config, db.categories.filter((c) => c.active));
  }

  if (method === 'get' && cleanPath === '/public/stats') {
    return makeResponse(config, {
      ...computeStats(db.complaints),
      totalPanchayats: db.panchayats.filter((p) => p.active !== false).length,
    });
  }

  if (method === 'get' && cleanPath === '/public/complaints/track') {
    const code = (config.params?.complaintId || '').trim().toLowerCase();
    const comp = db.complaints.find((c) => c.complaintCode.toLowerCase() === code);
    if (!comp) {
      return makeError(config, 404, `Complaint with ID '${config.params?.complaintId || ''}' was not found.`);
    }
    const detail = toDetail(comp, db);
    return makeResponse(config, {
      complaintCode: detail.complaintCode,
      panchayatId: detail.panchayatId,
      panchayatCode: detail.panchayatCode,
      panchayatName: detail.panchayatName,
      title: detail.title,
      categoryName: detail.categoryName,
      villageName: detail.villageName,
      status: detail.status,
      statusLabel: detail.statusLabel,
      departmentName: detail.departmentName,
      officialName: detail.officialName,
      adminRemarks: detail.adminRemarks,
      resolutionRemarks: detail.resolutionRemarks,
      submittedAt: detail.submittedAt,
      resolvedAt: detail.resolvedAt,
      statusHistory: detail.statusHistory,
    });
  }

  // Require auth beyond this point
  const user = getAuthUser(config, db);
  if (!user) {
    return makeError(config, 401, 'Authentication is required to access this resource.');
  }

  // ---------------- CITIZEN ----------------
  if (cleanPath.startsWith('/citizen')) {
    if (user.role !== 'CITIZEN') {
      return makeError(config, 403, 'You do not have permission to access this resource.');
    }

    const myComplaints = db.complaints
      .filter((c) => c.citizenId === user.id)
      .sort((a, b) => new Date(b.submittedAt) - new Date(a.submittedAt));

    if (method === 'get' && cleanPath === '/citizen/dashboard') {
      return makeResponse(config, computeStats(myComplaints));
    }

    if (method === 'get' && cleanPath === '/citizen/notifications') {
      const list = db.notifications
        .filter((n) => n.citizenId === user.id)
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      const unreadCount = list.filter((n) => !n.read).length;
      return makeResponse(config, { unreadCount, notifications: list });
    }

    const readNotifMatch = cleanPath.match(/^\/citizen\/notifications\/(\d+)\/read$/);
    if (method === 'put' && readNotifMatch) {
      const nid = Number(readNotifMatch[1]);
      const item = db.notifications.find((n) => n.id === nid && n.citizenId === user.id);
      if (item) {
        item.read = true;
        saveDb(db);
      }
      return makeResponse(config, null, 204);
    }

    if (method === 'put' && cleanPath === '/citizen/notifications/read-all') {
      db.notifications.forEach((n) => {
        if (n.citizenId === user.id) n.read = true;
      });
      saveDb(db);
      return makeResponse(config, null, 204);
    }

    if (method === 'get' && cleanPath === '/citizen/complaints') {
      return makeResponse(config, myComplaints.map((c) => toSummary(c, db)));
    }

    if (method === 'post' && cleanPath === '/citizen/complaints') {
      let body = {};
      let imageDataUrl = null;
      if (config.data instanceof FormData) {
        body = {
          panchayatId: Number(config.data.get('panchayatId')),
          categoryId: Number(config.data.get('categoryId')),
          title: config.data.get('title'),
          description: config.data.get('description'),
          villageName: config.data.get('villageName'),
          locationDetails: config.data.get('locationDetails'),
        };
        const photoFile = config.data.get('photo');
        if (!photoFile || typeof photoFile !== 'object' || photoFile.size <= 0) {
          return makeError(config, 400, 'Supporting photograph is required to submit a complaint.');
        }
        if (!['image/jpeg', 'image/png', 'image/webp'].includes(photoFile.type)) {
          return makeError(config, 400, 'Only JPG, JPEG, PNG, and WEBP images are allowed.');
        }
        if (photoFile.size > 5 * 1024 * 1024) {
          return makeError(config, 400, 'Uploaded photograph must not exceed 5 MB.');
        }
        imageDataUrl = await readFileAsDataUrl(photoFile);
      } else {
        body = parseBody(config.data);
        return makeError(config, 400, 'Supporting photograph is required to submit a complaint.');
      }

      const panchayat = db.panchayats.find((p) => p.id === Number(body.panchayatId));
      if (!panchayat) {
        return makeError(config, 400, 'Please select a valid Gram Panchayat office.');
      }

      if (!db.categories.some((cat) => cat.id === Number(body.categoryId))) {
        return makeError(config, 400, 'Selected complaint category does not exist.');
      }

      const nextId = db.complaints.reduce((max, c) => Math.max(max, c.id), 0) + 1;
      const year = new Date().getFullYear();
      let seq = nextId;
      let code = `GP-${year}-${String(seq).padStart(4, '0')}`;
      while (db.complaints.some((c) => c.complaintCode.toLowerCase() === code.toLowerCase())) {
        seq += 1;
        code = `GP-${year}-${String(seq).padStart(4, '0')}`;
      }

      const timestamp = new Date().toISOString();
      const newComplaint = {
        id: nextId,
        complaintCode: code,
        panchayatId: panchayat.id,
        citizenId: user.id,
        categoryId: Number(body.categoryId),
        title: (body.title || '').trim(),
        description: (body.description || '').trim(),
        villageName: (body.villageName || '').trim(),
        locationDetails: (body.locationDetails || '').trim(),
        imagePath: imageDataUrl,
        departmentId: null,
        officialId: null,
        status: 'SUBMITTED',
        adminRemarks: null,
        resolutionRemarks: null,
        submittedAt: timestamp,
        resolvedAt: null,
        updatedAt: timestamp,
        statusHistory: [
          {
            id: Date.now(),
            status: 'SUBMITTED',
            remarks: `Complaint submitted to ${panchayat.name} (${panchayat.officeCode}).`,
            updatedByRole: 'CITIZEN',
            updatedByName: user.fullName,
            changedAt: timestamp,
          },
        ],
      };

      db.complaints.push(newComplaint);
      saveDb(db);
      return makeResponse(config, toDetail(newComplaint, db), 201);
    }

    const fbMatch = cleanPath.match(/^\/citizen\/complaints\/([^/]+)\/feedback$/);
    if (method === 'post' && fbMatch) {
      const code = decodeURIComponent(fbMatch[1]).toLowerCase();
      const comp = db.complaints.find((c) => c.complaintCode.toLowerCase() === code);
      if (!comp) return makeError(config, 404, 'Complaint not found.');
      if (comp.citizenId !== user.id) {
        return makeError(config, 403, 'You can only submit feedback for your own complaints.');
      }
      if (comp.status !== 'RESOLVED') {
        return makeError(config, 400, 'Feedback can only be submitted after the complaint is resolved.');
      }
      if (db.feedbacks.some((f) => f.complaintId === comp.id)) {
        return makeError(config, 409, 'Feedback has already been submitted for this complaint.');
      }
      const body = parseBody(config.data);
      const fb = {
        id: db.feedbacks.reduce((max, f) => Math.max(max, f.id), 0) + 1,
        complaintId: comp.id,
        complaintCode: comp.complaintCode,
        citizenId: user.id,
        citizenName: user.fullName,
        rating: Number(body.rating),
        message: (body.message || '').trim(),
        createdAt: new Date().toISOString(),
      };
      db.feedbacks.push(fb);
      saveDb(db);
      return makeResponse(config, fb, 201);
    }

    const detailMatch = cleanPath.match(/^\/citizen\/complaints\/([^/]+)$/);
    if (method === 'get' && detailMatch) {
      const code = decodeURIComponent(detailMatch[1]).toLowerCase();
      const comp = db.complaints.find((c) => c.complaintCode.toLowerCase() === code);
      if (!comp) return makeError(config, 404, 'Complaint not found.');
      if (comp.citizenId !== user.id) {
        return makeError(config, 403, 'You are not authorized to view this complaint.');
      }
      return makeResponse(config, toDetail(comp, db));
    }
  }

  // ---------------- ADMIN ----------------
  if (cleanPath.startsWith('/admin')) {
    if (user.role !== 'ADMIN') {
      return makeError(config, 403, 'You do not have permission to access this resource.');
    }
    if (!user.panchayatId) {
      return makeError(config, 401, 'Please sign in again and select your Gram Panchayat office.');
    }

    const officeComplaints = db.complaints.filter((c) => c.panchayatId === user.panchayatId);
    const adminOffice = db.panchayats.find((p) => p.id === user.panchayatId);

    const ensureSameOffice = (comp) => {
      if (comp.panchayatId !== user.panchayatId) {
        const compOffice = db.panchayats.find((p) => p.id === comp.panchayatId);
        return makeError(
          config,
          403,
          `Access denied. Complaint ${comp.complaintCode} is registered under ${compOffice?.name || 'another office'} (${compOffice?.officeCode || ''}), not ${adminOffice?.name || 'your office'} (${adminOffice?.officeCode || ''}).`
        );
      }
      return null;
    };

    if (method === 'get' && cleanPath === '/admin/dashboard') {
      return makeResponse(config, computeStats(officeComplaints));
    }

    if (method === 'get' && cleanPath === '/admin/complaints') {
      const { search, categoryId, village, status } = config.params || {};
      const s = (search || '').trim().toLowerCase();
      const list = officeComplaints
        .filter((c) => {
          if (s && !c.complaintCode.toLowerCase().includes(s) && !c.title.toLowerCase().includes(s)) {
            return false;
          }
          if (categoryId && c.categoryId !== Number(categoryId)) return false;
          if (village && c.villageName.toLowerCase() !== village.trim().toLowerCase()) return false;
          if (status && c.status !== status) return false;
          return true;
        })
        .sort((a, b) => new Date(b.submittedAt) - new Date(a.submittedAt))
        .map((c) => toSummary(c, db));
      return makeResponse(config, list);
    }

    if (method === 'get' && cleanPath === '/admin/panchayats') {
      return makeResponse(config, computePanchayatRankings(db));
    }

    if (method === 'post' && cleanPath === '/admin/panchayats') {
      const body = parseBody(config.data);
      const name = (body.name || '').trim();
      const officeCode = (body.officeCode || '').trim().toUpperCase();
      if (!name || !officeCode) {
        return makeError(config, 400, 'Gram Panchayat name and Unique Office ID are required.');
      }
      if (!/^GP-OFF-\d+$/.test(officeCode)) {
        return makeError(
          config,
          400,
          'Unique Office ID must use the GP-OFF- prefix followed by digits (e.g., GP-OFF-106).'
        );
      }
      if (!/^GP-OFF-\d+$/.test(officeCode)) {
        return makeError(
          config,
          400,
          'Unique Office ID must use the GP-OFF- prefix followed by digits (e.g., GP-OFF-106).'
        );
      }
      if (db.panchayats.some((p) => p.officeCode.toLowerCase() === officeCode.toLowerCase())) {
        return makeError(config, 409, `Office ID '${officeCode}' is already assigned to another Gram Panchayat.`);
      }
      if (db.panchayats.some((p) => p.name.toLowerCase() === name.toLowerCase())) {
        return makeError(config, 409, 'A Gram Panchayat office with this name already exists.');
      }
      const cleanAddress = (body.address || '').trim();
      const cleanPhone = (body.contactPhone || '').trim();
      const cleanEmail = (body.contactEmail || '').trim().toLowerCase();
      if (cleanAddress && db.panchayats.some((p) => (p.address || '').trim().toLowerCase() === cleanAddress.toLowerCase())) {
        return makeError(config, 409, 'This office address already exists for another Gram Panchayat office.');
      }
      if (
        cleanPhone &&
        (db.panchayats.some((p) => (p.contactPhone || '').trim() === cleanPhone) ||
          db.admins.some((a) => a.mobileNumber === cleanPhone))
      ) {
        return makeError(config, 409, 'This contact phone already exists for another Gram Panchayat office.');
      }
      if (
        cleanEmail &&
        (db.panchayats.some((p) => (p.contactEmail || '').toLowerCase() === cleanEmail) ||
          db.admins.some((a) => a.email.toLowerCase() === cleanEmail))
      ) {
        return makeError(config, 409, 'This contact email already exists for another Gram Panchayat office.');
      }
      const nextId = db.panchayats.reduce((max, p) => Math.max(max, p.id), 0) + 1;
      const newOffice = {
        id: nextId,
        officeCode,
        name,
        taluk: (body.taluk || '').trim(),
        district: (body.district || '').trim(),
        address: (body.address || '').trim(),
        contactPhone: (body.contactPhone || '').trim() || null,
        contactEmail: (body.contactEmail || '').trim() || null,
        active: true,
      };
      db.panchayats.push(newOffice);

      const adminSlug = name.toLowerCase().replace(/[^a-z0-9]+/g, '.').replace(/^\.+|\.+$/g, '').split('.')[0] || `office${nextId}`;
      const newAdminUsername = `admin.${adminSlug}`;
      if (!db.admins.some((a) => a.username.toLowerCase() === newAdminUsername)) {
        db.admins.push({
          id: db.admins.reduce((max, a) => Math.max(max, a.id), 0) + 1,
          panchayatId: newOffice.id,
          fullName: `${name} PDO`,
          username: newAdminUsername,
          email: `${adminSlug}.admin@gpportal.gov.in`,
          password: 'Admin@123',
          designation: `Panchayat Development Officer (${officeCode})`,
          mobileNumber: body.contactPhone || '9845099990',
        });
      }

      saveDb(db);
      return makeResponse(config, { ...newOffice, adminUsername: newAdminUsername }, 201);
    }

    const adminDetailMatch = cleanPath.match(/^\/admin\/complaints\/([^/]+)$/);
    if (method === 'get' && adminDetailMatch) {
      const code = decodeURIComponent(adminDetailMatch[1]).toLowerCase();
      const comp = db.complaints.find((c) => c.complaintCode.toLowerCase() === code);
      if (!comp) return makeError(config, 404, 'Complaint not found.');
      const denied = ensureSameOffice(comp);
      if (denied) return denied;
      return makeResponse(config, toDetail(comp, db));
    }

    const verifyMatch = cleanPath.match(/^\/admin\/complaints\/([^/]+)\/verify$/);
    if (method === 'put' && verifyMatch) {
      const code = decodeURIComponent(verifyMatch[1]).toLowerCase();
      const comp = db.complaints.find((c) => c.complaintCode.toLowerCase() === code);
      if (!comp) return makeError(config, 404, 'Complaint not found.');
      const denied = ensureSameOffice(comp);
      if (denied) return denied;
      const body = parseBody(config.data);
      const accepted = Boolean(body.accepted);
      const remarks = (body.remarks || '').trim();
      if (!accepted && !remarks) {
        return makeError(config, 400, 'Remarks are required when rejecting a complaint.');
      }
      comp.status = accepted ? 'VERIFIED' : 'REJECTED';
      if (remarks) comp.adminRemarks = remarks;
      comp.updatedAt = new Date().toISOString();
      comp.statusHistory.push({
        id: Date.now(),
        status: comp.status,
        remarks: remarks || (accepted ? 'Complaint details and location verified.' : 'Complaint rejected.'),
        updatedByRole: 'ADMIN',
        updatedByName: user.fullName,
        changedAt: comp.updatedAt,
      });
      if (accepted) {
        db.notifications.push({
          id: Date.now() + 1,
          citizenId: comp.citizenId,
          complaintCode: comp.complaintCode,
          title: `Application Accepted (${comp.complaintCode})`,
          message: `Your application number : ${comp.complaintCode} is submitted. Thank you for your step, we sincerely consider your complaint. Thank you!`,
          read: false,
          createdAt: comp.updatedAt,
        });
      }
      saveDb(db);
      return makeResponse(config, toDetail(comp, db));
    }

    const assignMatch = cleanPath.match(/^\/admin\/complaints\/([^/]+)\/assign$/);
    if (method === 'put' && assignMatch) {
      const code = decodeURIComponent(assignMatch[1]).toLowerCase();
      const comp = db.complaints.find((c) => c.complaintCode.toLowerCase() === code);
      if (!comp) return makeError(config, 404, 'Complaint not found.');
      const denied = ensureSameOffice(comp);
      if (denied) return denied;
      if (comp.status === 'SUBMITTED') {
        return makeError(config, 400, 'Please verify the complaint details in Step 1 before assigning a department and official.');
      }
      if (comp.status === 'REJECTED' || comp.status === 'RESOLVED') {
        return makeError(config, 400, `Cannot reassign a complaint that is already ${STATUS_LABELS[comp.status]}.`);
      }
      const body = parseBody(config.data);
      const dept = body.departmentId ? db.departments.find((d) => d.id === Number(body.departmentId)) : null;
      const official = body.officialId ? db.officials.find((o) => o.id === Number(body.officialId)) : null;

      if (dept) comp.departmentId = dept.id;
      if (official) {
        if (dept && official.departmentId !== dept.id) {
          return makeError(config, 400, 'Selected official does not belong to the chosen department.');
        }
        if (!dept) comp.departmentId = official.departmentId;
        comp.officialId = official.id;
      } else if (dept && comp.officialId) {
        const currentOff = db.officials.find((o) => o.id === comp.officialId);
        if (currentOff && currentOff.departmentId !== dept.id) {
          comp.officialId = null;
        }
      }

      if (!comp.departmentId && !comp.officialId) {
        return makeError(config, 400, 'Select a department or responsible official to assign.');
      }

      const remarks = (body.remarks || '').trim();
      if (remarks) comp.adminRemarks = remarks;
      if (comp.status === 'SUBMITTED' || comp.status === 'VERIFIED') {
        comp.status = 'ASSIGNED';
      }
      comp.updatedAt = new Date().toISOString();

      const parts = [];
      const assignedDept = db.departments.find((d) => d.id === comp.departmentId);
      const assignedOff = db.officials.find((o) => o.id === comp.officialId);
      if (assignedDept) parts.push(`Assigned to ${assignedDept.name}`);
      if (assignedOff) parts.push(`Forwarded to ${assignedOff.fullName} (${assignedOff.designation})`);
      if (remarks) parts.push(`Remarks: ${remarks}`);

      comp.statusHistory.push({
        id: Date.now(),
        status: comp.status,
        remarks: parts.join(' | '),
        updatedByRole: 'ADMIN',
        updatedByName: user.fullName,
        changedAt: comp.updatedAt,
      });
      saveDb(db);
      return makeResponse(config, toDetail(comp, db));
    }

    const statusMatch = cleanPath.match(/^\/admin\/complaints\/([^/]+)\/status$/);
    if (method === 'put' && statusMatch) {
      const code = decodeURIComponent(statusMatch[1]).toLowerCase();
      const comp = db.complaints.find((c) => c.complaintCode.toLowerCase() === code);
      if (!comp) return makeError(config, 404, 'Complaint not found.');
      const denied = ensureSameOffice(comp);
      if (denied) return denied;
      if (comp.status === 'SUBMITTED') {
        return makeError(config, 400, 'Please verify the complaint details in Step 1 before updating the status.');
      }
      if (comp.status === 'REJECTED') {
        return makeError(config, 400, 'This complaint was rejected in Step 1. Re-verify and accept it before updating status.');
      }
      if (!comp.departmentId && !comp.officialId) {
        return makeError(config, 400, 'Please assign a department and responsible official in Step 2 before updating the complaint status.');
      }
      const body = parseBody(config.data);
      const newStatus = body.status;
      if (!newStatus || !STATUS_LABELS[newStatus]) {
        return makeError(config, 400, 'Please select a valid target status.');
      }

      const remarks = (body.remarks || '').trim();
      const resRemarks = (body.resolutionRemarks || remarks).trim();
      const nowIso = new Date().toISOString();

      if (newStatus === 'RESOLVED') {
        if (!comp.resolvedImagePath) {
          return makeError(config, 400, 'Result / resolved photograph is required to mark a complaint as Resolved.');
        }
        if (!resRemarks) {
          return makeError(config, 400, 'Resolution remarks are required when marking a complaint as Resolved.');
        }
        comp.resolutionRemarks = resRemarks;
        comp.resolvedAt = nowIso;
      } else if (newStatus === 'REJECTED') {
        if (!remarks) {
          return makeError(config, 400, 'Rejection remarks are required.');
        }
        comp.adminRemarks = remarks;
      } else {
        if (remarks) comp.adminRemarks = remarks;
        comp.resolvedAt = null;
      }

      comp.status = newStatus;
      comp.updatedAt = nowIso;
      comp.statusHistory.push({
        id: Date.now(),
        status: newStatus,
        remarks: newStatus === 'RESOLVED' ? comp.resolutionRemarks : (remarks || `Status updated to ${STATUS_LABELS[newStatus]}`),
        updatedByRole: 'ADMIN',
        updatedByName: user.fullName,
        changedAt: nowIso,
      });
      saveDb(db);
      return makeResponse(config, toDetail(comp, db));
    }

    const resolveMatch = cleanPath.match(/^\/admin\/complaints\/([^/]+)\/resolve$/);
    if (method === 'post' && resolveMatch) {
      const code = decodeURIComponent(resolveMatch[1]).toLowerCase();
      const comp = db.complaints.find((c) => c.complaintCode.toLowerCase() === code);
      if (!comp) return makeError(config, 404, 'Complaint not found.');
      const denied = ensureSameOffice(comp);
      if (denied) return denied;
      if (comp.status === 'SUBMITTED') {
        return makeError(config, 400, 'Please verify the complaint details in Step 1 before resolving.');
      }
      if (comp.status === 'REJECTED') {
        return makeError(config, 400, 'This complaint was rejected in Step 1. Re-verify and accept it before resolving.');
      }
      if (!comp.departmentId && !comp.officialId) {
        return makeError(config, 400, 'Please assign a department and responsible official in Step 2 before resolving.');
      }
      const resRemarks = config.data instanceof FormData ? (config.data.get('resolutionRemarks') || '').trim() : '';
      if (!resRemarks) {
        return makeError(config, 400, 'Resolution remarks are required when marking a complaint as Resolved.');
      }
      const photoFile = config.data instanceof FormData ? config.data.get('photo') : null;
      if (!photoFile || typeof photoFile !== 'object' || photoFile.size <= 0) {
        return makeError(config, 400, 'Result / resolved photograph is required to mark a complaint as Resolved.');
      }
      if (!['image/jpeg', 'image/png', 'image/webp'].includes(photoFile.type)) {
        return makeError(config, 400, 'Only JPG, JPEG, PNG, and WEBP images are allowed.');
      }
      if (photoFile.size > 5 * 1024 * 1024) {
        return makeError(config, 400, 'Uploaded photograph must not exceed 5 MB.');
      }
      const nowIso = new Date().toISOString();
      comp.resolvedImagePath = await readFileAsDataUrl(photoFile);
      comp.resolutionRemarks = resRemarks;
      comp.resolvedAt = nowIso;
      comp.status = 'RESOLVED';
      comp.updatedAt = nowIso;
      comp.statusHistory.push({
        id: Date.now(),
        status: 'RESOLVED',
        remarks: comp.resolutionRemarks,
        updatedByRole: 'ADMIN',
        updatedByName: user.fullName,
        changedAt: nowIso,
      });
      saveDb(db);
      return makeResponse(config, toDetail(comp, db));
    }

    const resolvedPhotoMatch = cleanPath.match(/^\/admin\/complaints\/([^/]+)\/resolved-photo$/);
    if (method === 'post' && resolvedPhotoMatch) {
      const code = decodeURIComponent(resolvedPhotoMatch[1]).toLowerCase();
      const comp = db.complaints.find((c) => c.complaintCode.toLowerCase() === code);
      if (!comp) return makeError(config, 404, 'Complaint not found.');
      const denied = ensureSameOffice(comp);
      if (denied) return denied;
      if (comp.status !== 'RESOLVED') {
        return makeError(config, 400, 'Mark the complaint as Resolved before posting a result photograph.');
      }
      const photoFile = config.data instanceof FormData ? config.data.get('photo') : null;
      if (!photoFile || typeof photoFile !== 'object' || photoFile.size <= 0) {
        return makeError(config, 400, 'Please choose a result photograph to upload.');
      }
      if (!['image/jpeg', 'image/png', 'image/webp'].includes(photoFile.type)) {
        return makeError(config, 400, 'Only JPG, JPEG, PNG, and WEBP images are allowed.');
      }
      if (photoFile.size > 5 * 1024 * 1024) {
        return makeError(config, 400, 'Uploaded photograph must not exceed 5 MB.');
      }
      comp.resolvedImagePath = await readFileAsDataUrl(photoFile);
      comp.updatedAt = new Date().toISOString();
      comp.statusHistory.push({
        id: Date.now(),
        status: 'RESOLVED',
        remarks: 'Result / resolved work photograph posted by official.',
        updatedByRole: 'ADMIN',
        updatedByName: user.fullName,
        changedAt: comp.updatedAt,
      });
      saveDb(db);
      return makeResponse(config, toDetail(comp, db));
    }

    if (method === 'get' && cleanPath === '/admin/villages') {
      const villages = [...new Set(officeComplaints.map((c) => c.villageName))].sort();
      return makeResponse(config, villages);
    }

    if (method === 'get' && cleanPath === '/admin/departments') {
      return makeResponse(config, [...db.departments].sort((a, b) => a.name.localeCompare(b.name)));
    }

    if (method === 'post' && cleanPath === '/admin/departments') {
      const body = parseBody(config.data);
      const name = (body.name || '').trim();
      if (db.departments.some((d) => d.name.toLowerCase() === name.toLowerCase())) {
        return makeError(config, 409, 'A department with this name already exists.');
      }
      const dept = {
        id: db.departments.reduce((max, d) => Math.max(max, d.id), 0) + 1,
        name,
        description: (body.description || '').trim() || null,
        contactEmail: (body.contactEmail || '').trim() || null,
        contactPhone: (body.contactPhone || '').trim() || null,
      };
      db.departments.push(dept);
      saveDb(db);
      return makeResponse(config, dept, 201);
    }

    if (method === 'get' && cleanPath === '/admin/officials') {
      const deptId = config.params?.departmentId ? Number(config.params.departmentId) : null;
      const list = db.officials
        .filter((o) => o.active && (!deptId || o.departmentId === deptId))
        .map((o) => ({
          ...o,
          department: db.departments.find((d) => d.id === o.departmentId) || null,
        }))
        .sort((a, b) => a.fullName.localeCompare(b.fullName));
      return makeResponse(config, list);
    }

    if (method === 'post' && cleanPath === '/admin/officials') {
      const body = parseBody(config.data);
      const dept = db.departments.find((d) => d.id === Number(body.departmentId));
      if (!dept) return makeError(config, 400, 'Selected department does not exist.');
      if (db.officials.some((o) => o.mobileNumber === (body.mobileNumber || '').trim())) {
        return makeError(config, 409, 'An official with this mobile number already exists.');
      }
      const official = {
        id: db.officials.reduce((max, o) => Math.max(max, o.id), 0) + 1,
        fullName: (body.fullName || '').trim(),
        designation: (body.designation || '').trim(),
        mobileNumber: (body.mobileNumber || '').trim(),
        email: (body.email || '').trim() || null,
        departmentId: dept.id,
        active: true,
      };
      db.officials.push(official);
      saveDb(db);
      return makeResponse(config, { ...official, department: dept }, 201);
    }

    if (method === 'post' && cleanPath === '/admin/officials/bulk') {
      const body = parseBody(config.data);
      const dept = db.departments.find((d) => d.id === Number(body.departmentId));
      if (!dept) return makeError(config, 400, 'Selected department does not exist.');

      const items = Array.isArray(body.officials) ? body.officials : [];
      if (items.length === 0) {
        return makeError(config, 400, 'Add at least one official to save.');
      }

      const seenMobiles = new Set();
      const created = [];
      let nextId = db.officials.reduce((max, o) => Math.max(max, o.id), 0);

      for (let idx = 0; idx < items.length; idx += 1) {
        const item = items[idx] || {};
        const fullName = (item.fullName || '').trim();
        const designation = (item.designation || '').trim();
        const mobileNumber = (item.mobileNumber || '').trim();
        const email = (item.email || '').trim() || null;

        if (fullName.length < 2) {
          return makeError(config, 400, `Official #${idx + 1}: Full name must be at least 2 characters.`);
        }
        if (designation.length < 2) {
          return makeError(config, 400, `Official #${idx + 1}: Designation is required.`);
        }
        if (!/^[6-9]\d{9}$/.test(mobileNumber)) {
          return makeError(config, 400, `Official #${idx + 1}: Enter a valid 10-digit Indian mobile number.`);
        }
        if (seenMobiles.has(mobileNumber)) {
          return makeError(config, 400, `Duplicate mobile number ${mobileNumber} inside the list.`);
        }
        if (db.officials.some((o) => o.mobileNumber === mobileNumber)) {
          return makeError(config, 409, `Official #${idx + 1}: Mobile number ${mobileNumber} already exists.`);
        }
        seenMobiles.add(mobileNumber);

        nextId += 1;
        created.push({
          id: nextId,
          fullName,
          designation,
          mobileNumber,
          email,
          departmentId: dept.id,
          active: true,
        });
      }

      db.officials.push(...created);
      saveDb(db);
      return makeResponse(
        config,
        created.map((o) => ({ ...o, department: dept })),
        201
      );
    }

    if (method === 'get' && cleanPath === '/admin/reports') {
      const catCounts = new Map();
      const vilCounts = new Map();
      const statusCounts = new Map();
      const officeComplaintIds = new Set(officeComplaints.map((c) => c.id));

      officeComplaints.forEach((c) => {
        const catName = db.categories.find((cat) => cat.id === c.categoryId)?.name || 'Other';
        catCounts.set(catName, (catCounts.get(catName) || 0) + 1);
        vilCounts.set(c.villageName, (vilCounts.get(c.villageName) || 0) + 1);
        const stLabel = STATUS_LABELS[c.status] || c.status;
        statusCounts.set(stLabel, (statusCounts.get(stLabel) || 0) + 1);
      });

      const toCountArray = (map) =>
        [...map.entries()]
          .map(([label, count]) => ({ label, count }))
          .sort((a, b) => b.count - a.count);

      const officeFeedbacks = db.feedbacks.filter((f) => officeComplaintIds.has(f.complaintId));
      const totalFb = officeFeedbacks.length;
      const avgRating = totalFb
        ? Math.round((officeFeedbacks.reduce((sum, f) => sum + f.rating, 0) / totalFb) * 10) / 10
        : 0;

      return makeResponse(config, {
        summary: computeStats(officeComplaints),
        categoryBreakdown: toCountArray(catCounts),
        villageBreakdown: toCountArray(vilCounts),
        statusBreakdown: toCountArray(statusCounts),
        panchayatRankings: computePanchayatRankings(db),
        totalFeedbackCount: totalFb,
        averageRating: avgRating,
        recentFeedback: [...officeFeedbacks].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 10),
      });
    }
  }

  return makeError(config, 404, `Endpoint not found: ${cleanPath}`);
}
