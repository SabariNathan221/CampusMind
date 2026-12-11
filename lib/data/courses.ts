

export interface Course {
  [key: string]: unknown
  code: string
  name: string
  department: string
  credits: number
  semester: number
  faculty: string
  enrolled: number
  maxCapacity: number
  description: string
}

export const COURSES: Course[] = [
  
  { code: "CS101", name: "Introduction to Programming", department: "Computer Science", credits: 4, semester: 1, faculty: "Dr. Kumar Sharma", enrolled: 145, maxCapacity: 160, description: "Fundamentals of programming using Python" },
  { code: "CS102", name: "Discrete Mathematics", department: "Computer Science", credits: 3, semester: 1, faculty: "Prof. Meera Iyer", enrolled: 138, maxCapacity: 150, description: "Logic, sets, relations, and graph theory" },
  { code: "CS201", name: "Data Structures", department: "Computer Science", credits: 4, semester: 3, faculty: "Dr. Kumar Sharma", enrolled: 120, maxCapacity: 130, description: "Arrays, trees, graphs, and heaps" },
  { code: "CS202", name: "Object Oriented Programming", department: "Computer Science", credits: 4, semester: 3, faculty: "Prof. Sunita Gupta", enrolled: 115, maxCapacity: 130, description: "OOP concepts with Java" },
  { code: "CS301", name: "Database Systems", department: "Computer Science", credits: 4, semester: 5, faculty: "Prof. Sunita Gupta", enrolled: 95, maxCapacity: 110, description: "SQL, normalization, transactions" },
  { code: "CS302", name: "Computer Networks", department: "Computer Science", credits: 3, semester: 5, faculty: "Dr. Kumar Sharma", enrolled: 88, maxCapacity: 100, description: "OSI model, TCP/IP, routing protocols" },
  { code: "CS303", name: "Operating Systems", department: "Computer Science", credits: 4, semester: 5, faculty: "Prof. Meera Iyer", enrolled: 92, maxCapacity: 110, description: "Process management, memory, file systems" },
  { code: "CS401", name: "Machine Learning", department: "Computer Science", credits: 3, semester: 7, faculty: "Prof. Meera Iyer", enrolled: 78, maxCapacity: 90, description: "Supervised and unsupervised learning" },
  { code: "CS402", name: "Cloud Computing", department: "Computer Science", credits: 3, semester: 7, faculty: "Prof. Sunita Gupta", enrolled: 72, maxCapacity: 90, description: "AWS, Azure, cloud architecture" },
  { code: "CS403", name: "Cyber Security", department: "Computer Science", credits: 3, semester: 7, faculty: "Dr. Kumar Sharma", enrolled: 68, maxCapacity: 80, description: "Network security, cryptography, ethical hacking" },
  { code: "CS404", name: "Software Engineering", department: "Computer Science", credits: 4, semester: 6, faculty: "Prof. Sunita Gupta", enrolled: 85, maxCapacity: 100, description: "SDLC, agile, testing methodologies" },

  
  { code: "EE101", name: "Basic Electronics", department: "Electronics", credits: 4, semester: 1, faculty: "Prof. Anita Verma", enrolled: 98, maxCapacity: 110, description: "Resistors, capacitors, diodes, transistors" },
  { code: "EE201", name: "Circuit Analysis", department: "Electronics", credits: 4, semester: 3, faculty: "Prof. Anita Verma", enrolled: 85, maxCapacity: 100, description: "KVL, KCL, Thevenin, Norton theorems" },
  { code: "EE202", name: "Digital Electronics", department: "Electronics", credits: 3, semester: 3, faculty: "Dr. Arjun Reddy", enrolled: 80, maxCapacity: 95, description: "Logic gates, flip-flops, counters" },
  { code: "EE301", name: "Digital Signal Processing", department: "Electronics", credits: 3, semester: 5, faculty: "Dr. Arjun Reddy", enrolled: 72, maxCapacity: 85, description: "Fourier transform, filters, z-transform" },
  { code: "EE302", name: "VLSI Design", department: "Electronics", credits: 4, semester: 5, faculty: "Prof. Anita Verma", enrolled: 65, maxCapacity: 80, description: "CMOS design, IC fabrication" },
  { code: "EE401", name: "Embedded Systems", department: "Electronics", credits: 3, semester: 7, faculty: "Dr. Arjun Reddy", enrolled: 58, maxCapacity: 70, description: "Microcontrollers, ARM, RTOS" },
  { code: "EE402", name: "RF Communication", department: "Electronics", credits: 3, semester: 7, faculty: "Prof. Anita Verma", enrolled: 52, maxCapacity: 65, description: "Antennas, modulation, wireless systems" },

  
  { code: "ME101", name: "Engineering Mechanics", department: "Mechanical", credits: 4, semester: 1, faculty: "Dr. Rajesh Patel", enrolled: 105, maxCapacity: 120, description: "Statics and dynamics of rigid bodies" },
  { code: "ME201", name: "Thermodynamics", department: "Mechanical", credits: 4, semester: 3, faculty: "Dr. Rajesh Patel", enrolled: 90, maxCapacity: 100, description: "Laws of thermodynamics, cycles, refrigeration" },
  { code: "ME202", name: "Strength of Materials", department: "Mechanical", credits: 4, semester: 3, faculty: "Dr. Rajesh Patel", enrolled: 88, maxCapacity: 100, description: "Stress, strain, beams, columns" },
  { code: "ME301", name: "Fluid Mechanics", department: "Mechanical", credits: 3, semester: 5, faculty: "Dr. Rajesh Patel", enrolled: 82, maxCapacity: 95, description: "Fluid statics, dynamics, Bernoulli's equation" },
  { code: "ME302", name: "Machine Design", department: "Mechanical", credits: 4, semester: 5, faculty: "Dr. Rajesh Patel", enrolled: 75, maxCapacity: 90, description: "Gears, bearings, shafts, springs" },
  { code: "ME401", name: "CAD/CAM", department: "Mechanical", credits: 3, semester: 7, faculty: "Dr. Rajesh Patel", enrolled: 62, maxCapacity: 75, description: "AutoCAD, SolidWorks, CNC programming" },
  { code: "ME402", name: "Robotics", department: "Mechanical", credits: 3, semester: 7, faculty: "Dr. Rajesh Patel", enrolled: 55, maxCapacity: 70, description: "Robot kinematics, dynamics, programming" },

  
  { code: "CE101", name: "Engineering Drawing", department: "Civil", credits: 3, semester: 1, faculty: "Dr. Vikram Singh", enrolled: 82, maxCapacity: 95, description: "Orthographic projections, sectional views" },
  { code: "CE201", name: "Structural Analysis", department: "Civil", credits: 4, semester: 3, faculty: "Dr. Vikram Singh", enrolled: 68, maxCapacity: 80, description: "Trusses, beams, influence lines" },
  { code: "CE202", name: "Soil Mechanics", department: "Civil", credits: 4, semester: 3, faculty: "Dr. Vikram Singh", enrolled: 65, maxCapacity: 80, description: "Soil classification, permeability, consolidation" },
  { code: "CE301", name: "Hydraulics", department: "Civil", credits: 3, semester: 5, faculty: "Dr. Vikram Singh", enrolled: 58, maxCapacity: 70, description: "Open channel flow, pipe networks" },
  { code: "CE302", name: "Transportation Engineering", department: "Civil", credits: 3, semester: 5, faculty: "Dr. Vikram Singh", enrolled: 55, maxCapacity: 70, description: "Highway design, traffic engineering" },
  { code: "CE401", name: "Environmental Engineering", department: "Civil", credits: 3, semester: 7, faculty: "Dr. Vikram Singh", enrolled: 48, maxCapacity: 60, description: "Water treatment, waste management" },

  
  { code: "MA101", name: "Calculus", department: "Mathematics", credits: 4, semester: 1, faculty: "Prof. Kavita Nair", enrolled: 160, maxCapacity: 180, description: "Differential and integral calculus" },
  { code: "MA102", name: "Linear Algebra", department: "Mathematics", credits: 3, semester: 1, faculty: "Prof. Kavita Nair", enrolled: 155, maxCapacity: 175, description: "Vectors, matrices, eigenvalues" },
  { code: "MA201", name: "Linear Algebra Advanced", department: "Mathematics", credits: 3, semester: 3, faculty: "Prof. Kavita Nair", enrolled: 150, maxCapacity: 170, description: "Advanced linear algebra concepts" },
  { code: "MA301", name: "Probability & Statistics", department: "Mathematics", credits: 3, semester: 5, faculty: "Prof. Kavita Nair", enrolled: 140, maxCapacity: 160, description: "Probability, distributions, hypothesis testing" },
  { code: "MA302", name: "Numerical Methods", department: "Mathematics", credits: 3, semester: 5, faculty: "Prof. Kavita Nair", enrolled: 130, maxCapacity: 150, description: "Root finding, interpolation, integration" },
  { code: "MA401", name: "Graph Theory", department: "Mathematics", credits: 3, semester: 7, faculty: "Prof. Kavita Nair", enrolled: 90, maxCapacity: 110, description: "Graphs, trees, colorings, flows" },
  { code: "MA402", name: "Abstract Algebra", department: "Mathematics", credits: 3, semester: 7, faculty: "Prof. Kavita Nair", enrolled: 75, maxCapacity: 95, description: "Groups, rings, fields" },

  
  { code: "IT101", name: "IT Fundamentals", department: "Information Technology", credits: 3, semester: 1, faculty: "Prof. Nisha Kapoor", enrolled: 110, maxCapacity: 130, description: "Basics of IT systems and infrastructure" },
  { code: "IT201", name: "Web Technologies", department: "Information Technology", credits: 4, semester: 3, faculty: "Prof. Nisha Kapoor", enrolled: 95, maxCapacity: 110, description: "HTML, CSS, JavaScript, React" },
  { code: "IT301", name: "Data Warehousing", department: "Information Technology", credits: 3, semester: 5, faculty: "Prof. Nisha Kapoor", enrolled: 78, maxCapacity: 90, description: "ETL, OLAP, data mining" },
  { code: "IT401", name: "Business Intelligence", department: "Information Technology", credits: 3, semester: 7, faculty: "Prof. Nisha Kapoor", enrolled: 65, maxCapacity: 80, description: "BI tools, dashboards, reporting" },

  
  { code: "EL101", name: "Basic Electrical Engineering", department: "Electrical", credits: 4, semester: 1, faculty: "Dr. Ramesh Nair", enrolled: 118, maxCapacity: 130, description: "DC and AC circuits, transformers" },
  { code: "EL201", name: "Power Systems", department: "Electrical", credits: 4, semester: 3, faculty: "Dr. Ramesh Nair", enrolled: 88, maxCapacity: 100, description: "Generation, transmission, distribution" },
  { code: "EL301", name: "Electric Machines", department: "Electrical", credits: 4, semester: 5, faculty: "Dr. Ramesh Nair", enrolled: 72, maxCapacity: 85, description: "DC motors, induction motors, synchronous machines" },
  { code: "EL401", name: "Renewable Energy", department: "Electrical", credits: 3, semester: 7, faculty: "Dr. Ramesh Nair", enrolled: 60, maxCapacity: 75, description: "Solar, wind, hydro energy systems" },
]
