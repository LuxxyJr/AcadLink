import { FacultyGuide, StudentProfile } from '../types';

export const INITIAL_FACULTY: FacultyGuide[] = [
  // Original 12 faculty guides (capacities scaled for 140-student cohort)
  {
    id: 'f1',
    name: 'Dr. Meera Nair',
    expertise: 'NLP, Large Language Models, Information Retrieval',
    keywords: ['nlp', 'llm', 'transformers', 'alignment', 'language', 'retrieval', 'rag', 'text'],
    domainGroup: 'NLP & LLMs',
    baseMaxCapacity: 7,
    maxCapacity: 7,
  },
  {
    id: 'f2',
    name: 'Prof. Vikram Rao',
    expertise: 'Computer Vision, Edge AI, Embedded Vision',
    keywords: ['vision', 'computer vision', 'edge ai', 'detection', 'opencv', 'camera', 'yolo'],
    domainGroup: 'Computer Vision & Edge AI',
    baseMaxCapacity: 7,
    maxCapacity: 7,
  },
  {
    id: 'f3',
    name: 'Dr. Arvind Kulkarni',
    expertise: 'Distributed Systems, Cloud Architecture, Go',
    keywords: ['distributed', 'cloud', 'go', 'kubernetes', 'microservices', 'consensus', 'raft'],
    domainGroup: 'Distributed & Cloud Systems',
    baseMaxCapacity: 7,
    maxCapacity: 7,
  },
  {
    id: 'f4',
    name: 'Dr. Ananya Sen',
    expertise: 'Biomedical ML, Healthcare Time Series',
    keywords: ['biomedical', 'healthcare', 'time series', 'ecg', 'clinical', 'genomics', 'medical'],
    domainGroup: 'Biomedical & Graph ML',
    baseMaxCapacity: 7,
    maxCapacity: 7,
  },
  {
    id: 'f5',
    name: 'Dr. S. Chatterjee',
    expertise: 'Graph Neural Networks, Combinatorial Optimization',
    keywords: ['graph', 'gnn', 'optimization', 'network', 'knowledge graph', 'combinatorial'],
    domainGroup: 'Biomedical & Graph ML',
    baseMaxCapacity: 6,
    maxCapacity: 6,
  },
  {
    id: 'f6',
    name: 'Prof. Priya Joshi',
    expertise: 'Cloud Security, Zero Trust, Network Protocols',
    keywords: ['security', 'zero trust', 'cloud security', 'cryptography', 'network', 'iam'],
    domainGroup: 'Distributed & Cloud Systems',
    baseMaxCapacity: 6,
    maxCapacity: 6,
  },
  {
    id: 'f7',
    name: 'Prof. R. Iyer',
    expertise: 'Data Engineering, ETL Pipelines, Analytics',
    keywords: ['data', 'etl', 'analytics', 'warehouse', 'spark', 'streaming', 'sql'],
    domainGroup: 'Data & Analytics',
    baseMaxCapacity: 8,
    maxCapacity: 8,
  },
  {
    id: 'f8',
    name: 'Dr. K. Verma',
    expertise: 'Quantum Computing, Qiskit, Quantum Algorithms',
    keywords: ['quantum', 'qiskit', 'qubit', 'quantum ml', 'circuits', 'cryptography'],
    domainGroup: 'Quantum Computing',
    baseMaxCapacity: 7,
    maxCapacity: 7,
  },
  {
    id: 'f9',
    name: 'Dr. R. Bose',
    expertise: 'Embedded Systems, RTOS, Autonomous Robotics',
    keywords: ['embedded', 'rtos', 'robotics', 'firmware', 'stm32', 'control', 'ros'],
    domainGroup: 'Embedded Systems & RTOS',
    baseMaxCapacity: 7,
    maxCapacity: 7,
  },
  {
    id: 'f10',
    name: 'Dr. Sneha Kulkarni',
    expertise: 'Multilingual NLP, Conversational AI, Speech',
    keywords: ['nlp', 'multilingual', 'speech', 'llm', 'chatbot', 'asr', 'dialogue'],
    domainGroup: 'NLP & LLMs',
    baseMaxCapacity: 6,
    maxCapacity: 6,
  },
  {
    id: 'f11',
    name: 'Dr. T. Banerjee',
    expertise: '3D Computer Vision, Medical Imaging, NeRF',
    keywords: ['vision', '3d', 'imaging', 'segmentation', 'edge ai', 'nerf', 'radiology'],
    domainGroup: 'Computer Vision & Edge AI',
    baseMaxCapacity: 6,
    maxCapacity: 6,
  },
  {
    id: 'f12',
    name: 'Prof. M. Deshmukh',
    expertise: 'Low-Power Embedded IoT, FPGA, Hardware Security',
    keywords: ['embedded', 'fpga', 'iot', 'rtos', 'verilog', 'microcontroller'],
    domainGroup: 'Embedded Systems & RTOS',
    baseMaxCapacity: 8,
    maxCapacity: 8,
  },
  // 10 additional faculty guides (22 total, 146 total slots)
  {
    id: 'f13',
    name: 'Prof. Siddharth Menon',
    expertise: 'LLM Reasoning, Agentic Workflows, Prompt Optimization',
    keywords: ['llm', 'reasoning', 'agents', 'nlp', 'evaluation', 'alignment'],
    domainGroup: 'NLP & LLMs',
    baseMaxCapacity: 7,
    maxCapacity: 7,
  },
  {
    id: 'f14',
    name: 'Dr. Kavita Deshpande',
    expertise: 'Semantic Search, Vector Databases, Document AI',
    keywords: ['rag', 'retrieval', 'nlp', 'semantic', 'text', 'embeddings'],
    domainGroup: 'NLP & LLMs',
    baseMaxCapacity: 6,
    maxCapacity: 6,
  },
  {
    id: 'f15',
    name: 'Dr. Aarohi Sengupta',
    expertise: 'Video Understanding, Pose Estimation, Vision Transformers',
    keywords: ['vision', 'video', 'vit', 'pose', 'tracking', 'action recognition'],
    domainGroup: 'Computer Vision & Edge AI',
    baseMaxCapacity: 7,
    maxCapacity: 7,
  },
  {
    id: 'f16',
    name: 'Prof. Harshvardhan Joshi',
    expertise: 'Autonomous Perception, LiDAR Fusion, TinyML',
    keywords: ['vision', 'lidar', 'perception', 'edge ai', 'tinyml', 'autonomous'],
    domainGroup: 'Computer Vision & Edge AI',
    baseMaxCapacity: 6,
    maxCapacity: 6,
  },
  {
    id: 'f17',
    name: 'Dr. Rajeshwari Pillai',
    expertise: 'Serverless Computing, Edge Orchestration, Rust',
    keywords: ['serverless', 'distributed', 'rust', 'cloud', 'wasm', 'edge'],
    domainGroup: 'Distributed & Cloud Systems',
    baseMaxCapacity: 6,
    maxCapacity: 6,
  },
  {
    id: 'f18',
    name: 'Prof. Nikhil Bhatnagar',
    expertise: 'Distributed Storage, Consensus, High-Throughput Systems',
    keywords: ['storage', 'consensus', 'distributed', 'raft', 'kafka', 'systems'],
    domainGroup: 'Distributed & Cloud Systems',
    baseMaxCapacity: 6,
    maxCapacity: 6,
  },
  {
    id: 'f19',
    name: 'Dr. Devika Krishnan',
    expertise: 'Computational Genomics, Protein Modeling, Bioinformatics',
    keywords: ['genomics', 'protein', 'biomedical', 'bioinformatics', 'sequence'],
    domainGroup: 'Biomedical & Graph ML',
    baseMaxCapacity: 6,
    maxCapacity: 6,
  },
  {
    id: 'f20',
    name: 'Prof. Pranab Mukherjee',
    expertise: 'Clinical Decision Support, EHR Graphs, Survival Analysis',
    keywords: ['clinical', 'healthcare', 'ehr', 'graph', 'biomedical', 'survival'],
    domainGroup: 'Biomedical & Graph ML',
    baseMaxCapacity: 6,
    maxCapacity: 6,
  },
  {
    id: 'f21',
    name: 'Dr. Shalini Verma',
    expertise: 'Data Lakehouses, Real-Time BI, Anomaly Detection',
    keywords: ['data', 'lakehouse', 'analytics', 'streaming', 'anomaly', 'sql'],
    domainGroup: 'Data & Analytics',
    baseMaxCapacity: 8,
    maxCapacity: 8,
  },
  {
    id: 'f22',
    name: 'Dr. Abhinav Tiwari',
    expertise: 'Quantum Error Correction, Photonic Circuits, Quantum ML',
    keywords: ['quantum', 'qiskit', 'photonic', 'quantum ml', 'error correction'],
    domainGroup: 'Quantum Computing',
    baseMaxCapacity: 6,
    maxCapacity: 6,
  },
];

const CORE_STUDENTS: StudentProfile[] = [
  {
    id: 1,
    name: 'Aarav Sharma',
    cgpa: 9.1,
    interests: 'NLP, Transformers',
    interestKeywords: ['nlp', 'transformers', 'llm'],
    domainGroup: 'NLP & LLMs',
    choices: ['Dr. Meera Nair', 'Prof. R. Iyer', 'Dr. Sneha Kulkarni'],
  },
  {
    id: 2,
    name: 'Diya Menon',
    cgpa: 8.8,
    interests: 'Computer Vision, Edge AI',
    interestKeywords: ['vision', 'computer vision', 'edge ai'],
    domainGroup: 'Computer Vision & Edge AI',
    choices: ['Prof. Vikram Rao', 'Dr. Ananya Sen', 'Dr. T. Banerjee'],
  },
  {
    id: 3,
    name: 'Rohan Verma',
    cgpa: 8.4,
    interests: 'Distributed Systems, Go',
    interestKeywords: ['distributed', 'go', 'cloud'],
    domainGroup: 'Distributed & Cloud Systems',
    choices: ['Dr. Arvind Kulkarni', 'Prof. Priya Joshi', 'Dr. R. Bose'],
  },
  {
    id: 4,
    name: 'Ananya Gupta',
    cgpa: 9.3,
    interests: 'LLM Safety, Alignment',
    interestKeywords: ['llm', 'alignment', 'nlp'],
    domainGroup: 'NLP & LLMs',
    choices: ['Dr. Meera Nair', 'Dr. S. Chatterjee', 'Prof. Siddharth Menon'],
  },
  {
    id: 5,
    name: 'Siddharth Nair',
    cgpa: 7.9,
    interests: 'Cloud Security, Zero Trust',
    interestKeywords: ['security', 'zero trust', 'cloud security'],
    domainGroup: 'Distributed & Cloud Systems',
    choices: ['Dr. Arvind Kulkarni', 'Prof. Priya Joshi', 'Dr. K. Verma'],
  },
  {
    id: 6,
    name: 'Ishita Roy',
    cgpa: 8.6,
    interests: 'Healthcare ML, Time Series',
    interestKeywords: ['healthcare', 'time series', 'biomedical'],
    domainGroup: 'Biomedical & Graph ML',
    choices: ['Dr. Ananya Sen', 'Dr. Meera Nair', 'Prof. Vikram Rao'],
  },
  {
    id: 7,
    name: 'Karthik Subramanian',
    cgpa: 8.1,
    interests: 'Graph Neural Networks',
    interestKeywords: ['graph', 'gnn', 'optimization'],
    domainGroup: 'Biomedical & Graph ML',
    choices: ['Dr. Meera Nair', 'Dr. S. Chatterjee', 'Prof. R. Iyer'],
  },
  {
    id: 8,
    name: 'Tanvi Deshpande',
    cgpa: 7.6,
    interests: 'Data Engineering, ETL',
    interestKeywords: ['data', 'etl', 'analytics'],
    domainGroup: 'Data & Analytics',
    choices: ['Dr. Arvind Kulkarni', 'Dr. S. Chatterjee', 'Prof. R. Iyer'],
  },
  {
    id: 9,
    name: 'Kabir Deshmukh',
    cgpa: 7.5,
    interests: 'Quantum Computing, Qiskit',
    interestKeywords: ['quantum', 'qiskit', 'circuits'],
    domainGroup: 'Quantum Computing',
    choices: ['Dr. K. Verma', 'Dr. Abhinav Tiwari', 'Dr. Ananya Sen'],
  },
  {
    id: 10,
    name: 'Neha Kulkarni',
    cgpa: 7.4,
    interests: 'Embedded Systems, RTOS',
    interestKeywords: ['embedded', 'rtos', 'firmware'],
    domainGroup: 'Embedded Systems & RTOS',
    choices: ['Dr. R. Bose', 'Prof. M. Deshmukh', 'Dr. Arvind Kulkarni'],
  },
  {
    id: 11,
    name: 'Riya Kapoor',
    cgpa: 8.9,
    interests: 'Retrieval Augmented Generation, NLP',
    interestKeywords: ['nlp', 'rag', 'retrieval'],
    domainGroup: 'NLP & LLMs',
    choices: ['Dr. Meera Nair', 'Dr. Kavita Deshpande', 'Prof. R. Iyer'],
  },
  {
    id: 12,
    name: 'Dev Patel',
    cgpa: 8.7,
    interests: 'LLM Fine-Tuning, Legal NLP',
    interestKeywords: ['llm', 'nlp', 'text'],
    domainGroup: 'NLP & LLMs',
    choices: ['Dr. Meera Nair', 'Dr. Sneha Kulkarni', 'Dr. S. Chatterjee'],
  },
  {
    id: 13,
    name: 'Karan Malhotra',
    cgpa: 8.5,
    interests: 'Edge Vision, Autonomous Drones',
    interestKeywords: ['vision', 'edge ai', 'detection'],
    domainGroup: 'Computer Vision & Edge AI',
    choices: ['Prof. Vikram Rao', 'Prof. Harshvardhan Joshi', 'Dr. R. Bose'],
  },
  {
    id: 14,
    name: 'Sanya Jain',
    cgpa: 8.3,
    interests: 'Object Tracking, YOLO Optimization',
    interestKeywords: ['vision', 'yolo', 'edge ai'],
    domainGroup: 'Computer Vision & Edge AI',
    choices: ['Prof. Vikram Rao', 'Dr. T. Banerjee', 'Prof. R. Iyer'],
  },
  {
    id: 15,
    name: 'Nikhil Joshi',
    cgpa: 8.6,
    interests: 'Kubernetes Scheduling, Go',
    interestKeywords: ['kubernetes', 'go', 'distributed'],
    domainGroup: 'Distributed & Cloud Systems',
    choices: ['Dr. Arvind Kulkarni', 'Prof. Priya Joshi', 'Prof. R. Iyer'],
  },
  {
    id: 16,
    name: 'Aditi Rao',
    cgpa: 8.4,
    interests: 'Consensus Protocols, Raft',
    interestKeywords: ['consensus', 'raft', 'distributed'],
    domainGroup: 'Distributed & Cloud Systems',
    choices: ['Dr. Arvind Kulkarni', 'Prof. Nikhil Bhatnagar', 'Dr. S. Chatterjee'],
  },
  {
    id: 17,
    name: 'Vikramaditya Sen',
    cgpa: 8.0,
    interests: 'Microservices Observability, Cloud',
    interestKeywords: ['microservices', 'cloud', 'distributed'],
    domainGroup: 'Distributed & Cloud Systems',
    choices: ['Dr. Arvind Kulkarni', 'Dr. Rajeshwari Pillai', 'Prof. R. Iyer'],
  },
  {
    id: 18,
    name: 'Pranav Nair',
    cgpa: 8.5,
    interests: 'ECG Anomaly Detection, Clinical ML',
    interestKeywords: ['ecg', 'clinical', 'biomedical'],
    domainGroup: 'Biomedical & Graph ML',
    choices: ['Dr. Ananya Sen', 'Prof. Pranab Mukherjee', 'Dr. S. Chatterjee'],
  },
  {
    id: 19,
    name: 'Megha Das',
    cgpa: 8.2,
    interests: 'Genomic Sequence Modeling',
    interestKeywords: ['genomics', 'biomedical', 'time series'],
    domainGroup: 'Biomedical & Graph ML',
    choices: ['Dr. Ananya Sen', 'Dr. Devika Krishnan', 'Dr. Meera Nair'],
  },
  {
    id: 20,
    name: 'Varun Iyer',
    cgpa: 8.7,
    interests: 'Knowledge Graphs, Supply Chain',
    interestKeywords: ['knowledge graph', 'graph', 'optimization'],
    domainGroup: 'Biomedical & Graph ML',
    choices: ['Dr. S. Chatterjee', 'Prof. R. Iyer', 'Dr. Meera Nair'],
  },
  {
    id: 21,
    name: 'Pooja Hegde',
    cgpa: 8.4,
    interests: 'Combinatorial Routing, GNNs',
    interestKeywords: ['combinatorial', 'gnn', 'optimization'],
    domainGroup: 'Biomedical & Graph ML',
    choices: ['Dr. S. Chatterjee', 'Dr. Arvind Kulkarni', 'Prof. R. Iyer'],
  },
  {
    id: 22,
    name: 'Aman Tiwari',
    cgpa: 8.1,
    interests: 'Zero Trust IAM, Network Security',
    interestKeywords: ['zero trust', 'iam', 'security'],
    domainGroup: 'Distributed & Cloud Systems',
    choices: ['Prof. Priya Joshi', 'Dr. Arvind Kulkarni', 'Dr. K. Verma'],
  },
  {
    id: 23,
    name: 'Shreya Kulkarni',
    cgpa: 7.8,
    interests: 'Streaming Data Warehouses, Spark',
    interestKeywords: ['streaming', 'spark', 'data'],
    domainGroup: 'Data & Analytics',
    choices: ['Prof. R. Iyer', 'Dr. Shalini Verma', 'Dr. S. Chatterjee'],
  },
  {
    id: 24,
    name: 'Arjun Mehta',
    cgpa: 9.2,
    interests: 'Quantum Error Correction, Qiskit',
    interestKeywords: ['quantum', 'qiskit', 'circuits'],
    domainGroup: 'Quantum Computing',
    choices: ['Dr. K. Verma', 'Dr. Abhinav Tiwari', 'Dr. Arvind Kulkarni'],
  },
  {
    id: 25,
    name: 'Zoya Khan',
    cgpa: 8.9,
    interests: 'Variational Quantum Algorithms',
    interestKeywords: ['quantum', 'quantum ml', 'circuits'],
    domainGroup: 'Quantum Computing',
    choices: ['Dr. K. Verma', 'Dr. Abhinav Tiwari', 'Dr. S. Chatterjee'],
  },
  {
    id: 26,
    name: 'Rishabh Sinha',
    cgpa: 8.6,
    interests: 'Quantum Cryptography, QKD',
    interestKeywords: ['quantum', 'cryptography', 'qiskit'],
    domainGroup: 'Quantum Computing',
    choices: ['Dr. K. Verma', 'Prof. Priya Joshi', 'Dr. Abhinav Tiwari'],
  },
  {
    id: 27,
    name: 'Tara Bose',
    cgpa: 8.5,
    interests: 'Quantum Machine Learning',
    interestKeywords: ['quantum ml', 'quantum', 'optimization'],
    domainGroup: 'Quantum Computing',
    choices: ['Dr. K. Verma', 'Dr. Abhinav Tiwari', 'Dr. Ananya Sen'],
  },
  {
    id: 28,
    name: 'Harsh Vardhan',
    cgpa: 8.3,
    interests: 'Autonomous Navigation, ROS2',
    interestKeywords: ['robotics', 'ros', 'control'],
    domainGroup: 'Embedded Systems & RTOS',
    choices: ['Dr. R. Bose', 'Prof. Vikram Rao', 'Prof. M. Deshmukh'],
  },
  {
    id: 29,
    name: 'Sneha Pillai',
    cgpa: 8.1,
    interests: 'Real-Time Control, STM32 Firmware',
    interestKeywords: ['rtos', 'stm32', 'firmware'],
    domainGroup: 'Embedded Systems & RTOS',
    choices: ['Dr. R. Bose', 'Prof. M. Deshmukh', 'Prof. Vikram Rao'],
  },
  {
    id: 30,
    name: 'Kunal Roy',
    cgpa: 8.0,
    interests: 'Robotic Manipulator Kinematics',
    interestKeywords: ['robotics', 'control', 'embedded'],
    domainGroup: 'Embedded Systems & RTOS',
    choices: ['Dr. R. Bose', 'Dr. T. Banerjee', 'Prof. M. Deshmukh'],
  },
  {
    id: 31,
    name: 'Isha Verma',
    cgpa: 7.9,
    interests: 'Low-Power IoT Nodes, RTOS',
    interestKeywords: ['iot', 'rtos', 'embedded'],
    domainGroup: 'Embedded Systems & RTOS',
    choices: ['Prof. M. Deshmukh', 'Dr. R. Bose', 'Prof. Priya Joshi'],
  },
  {
    id: 32,
    name: 'Omkar Joshi',
    cgpa: 8.4,
    interests: 'FPGA Accelerators, Verilog',
    interestKeywords: ['fpga', 'verilog', 'embedded'],
    domainGroup: 'Embedded Systems & RTOS',
    choices: ['Prof. M. Deshmukh', 'Dr. R. Bose', 'Dr. Arvind Kulkarni'],
  },
  {
    id: 33,
    name: 'Nandini Rao',
    cgpa: 7.7,
    interests: 'Hardware Security, Microcontroller',
    interestKeywords: ['microcontroller', 'embedded', 'iot'],
    domainGroup: 'Embedded Systems & RTOS',
    choices: ['Prof. M. Deshmukh', 'Prof. Priya Joshi', 'Dr. R. Bose'],
  },
  {
    id: 34,
    name: 'Aryan Saxena',
    cgpa: 8.6,
    interests: 'Multilingual Speech ASR, NLP',
    interestKeywords: ['multilingual', 'speech', 'asr'],
    domainGroup: 'NLP & LLMs',
    choices: ['Dr. Sneha Kulkarni', 'Dr. Meera Nair', 'Prof. R. Iyer'],
  },
  {
    id: 35,
    name: 'Kavya Nair',
    cgpa: 8.3,
    interests: 'Conversational Agents, Dialogue',
    interestKeywords: ['dialogue', 'chatbot', 'nlp'],
    domainGroup: 'NLP & LLMs',
    choices: ['Dr. Sneha Kulkarni', 'Dr. Meera Nair', 'Prof. Siddharth Menon'],
  },
  {
    id: 36,
    name: 'Raghav Bhatia',
    cgpa: 7.8,
    interests: 'Indic Language Models, Text Mining',
    interestKeywords: ['nlp', 'multilingual', 'text'],
    domainGroup: 'NLP & LLMs',
    choices: ['Dr. Meera Nair', 'Dr. Sneha Kulkarni', 'Dr. Kavita Deshpande'],
  },
  {
    id: 37,
    name: 'Meera Krishnan',
    cgpa: 8.8,
    interests: '3D Medical Image Segmentation',
    interestKeywords: ['3d', 'imaging', 'segmentation'],
    domainGroup: 'Computer Vision & Edge AI',
    choices: ['Dr. T. Banerjee', 'Dr. Ananya Sen', 'Prof. Vikram Rao'],
  },
  {
    id: 38,
    name: 'Yashwant Patil',
    cgpa: 8.2,
    interests: 'Neural Radiance Fields, 3D Vision',
    interestKeywords: ['nerf', '3d', 'vision'],
    domainGroup: 'Computer Vision & Edge AI',
    choices: ['Dr. T. Banerjee', 'Prof. Vikram Rao', 'Dr. Aarohi Sengupta'],
  },
  {
    id: 39,
    name: 'Suhani Agarwal',
    cgpa: 7.7,
    interests: 'Radiology Detection, Edge Vision',
    interestKeywords: ['radiology', 'vision', 'edge ai'],
    domainGroup: 'Computer Vision & Edge AI',
    choices: ['Prof. Vikram Rao', 'Dr. Ananya Sen', 'Dr. T. Banerjee'],
  },
  {
    id: 40,
    name: 'Devansh Mishra',
    cgpa: 7.5,
    interests: 'Graph Anomaly Detection, Analytics',
    interestKeywords: ['graph', 'analytics', 'data'],
    domainGroup: 'Biomedical & Graph ML',
    choices: ['Prof. R. Iyer', 'Dr. Ananya Sen', 'Dr. S. Chatterjee'],
  },
];

// Deterministic 100 additional student generator (students 41..140)
const FIRST_NAMES = [
  'Aadhya', 'Aditya', 'Akshay', 'Alisha', 'Anirudh', 'Anjali', 'Apoorva', 'Arnav', 'Atharva', 'Avni',
  'Bhavya', 'Chaitanya', 'Darshan', 'Deepika', 'Dhruv', 'Divya', 'Esha', 'Gaurav', 'Gayatri', 'Harini',
  'Hrithik', 'Ira', 'Ishaan', 'Janhavi', 'Jatin', 'Kalyani', 'Kartikeya', 'Keerthi', 'Kriti', 'Lakshay',
  'Lavanya', 'Madhav', 'Mahima', 'Manan', 'Manya', 'Mayank', 'Mihir', 'Mitali', 'Mohit', 'Mridul',
  'Naman', 'Navya', 'Neel', 'Niharika', 'Niranjan', 'Nisha', 'Ojas', 'Palak', 'Parth', 'Piyush',
  'Prachi', 'Pradyumna', 'Pragya', 'Prateek', 'Preeti', 'Raghavendra', 'Rajat', 'Rashi', 'Reva', 'Reyansh',
  'Riddhi', 'Ritvik', 'Roshni', 'Rudra', 'Saanvi', 'Sagar', 'Sahil', 'Sakshi', 'Samarth', 'Samiksha',
  'Sanchit', 'Sanjana', 'Sarthak', 'Saumya', 'Shaurya', 'Shikha', 'Shivam', 'Shraddha', 'Shreyas', 'Shruti',
  'Siddhi', 'Soham', 'Sonali', 'Soumya', 'Sparsh', 'Srishti', 'Subham', 'Sujal', 'Sukanya', 'Sumit',
  'Supriya', 'Surya', 'Swapnil', 'Tanmay', 'Tanya', 'Trisha', 'Uday', 'Utkarsh', 'Vaibhav', 'Vaishnavi',
];

const LAST_NAMES = [
  'Agarwal', 'Bansal', 'Bhatt', 'Chauhan', 'Choudhary', 'Desai', 'Dixit', 'Dutta', 'Garg', 'Ghosh',
  'Goel', 'Gowda', 'Hegde', 'Jadhav', 'Jain', 'Kamath', 'Kapur', 'Kaul', 'Khanna', 'Kulkarni',
  'Malhotra', 'Mehta', 'Menon', 'Mishra', 'Modi', 'Mukherjee', 'Nambiar', 'Narang', 'Nayak', 'Pandey',
  'Parekh', 'Patwardhan', 'Prabhu', 'Purohit', 'Rajan', 'Rathore', 'Reddy', 'Sabharwal', 'Sahu', 'Saxena',
  'Sethi', 'Shah', 'Shukla', 'Singhal', 'Solanki', 'Sood', 'Srinivasan', 'Swaminathan', 'Thakur', 'Trivedi',
];

interface DomainTemplate {
  domain: string;
  count: number;
  topics: { label: string; keywords: string[] }[];
  guides: string[];
  crossChoices: string[];
}

// Counts: 19 + 19 + 17 + 16 + 13 + 8 + 8 = 100 new students
// Combined with CORE_STUDENTS (6 NLP, 5 CV, 6 Dist, 7 Bio, 2 Data, 6 Quantum, 8 Embedded):
// Totals: NLP 25, CV 24, Dist 23, Bio 23, Data 15, Quantum 14, Embedded 16 => 140 total students!
const EXTRA_DOMAIN_TEMPLATES: DomainTemplate[] = [
  {
    domain: 'NLP & LLMs',
    count: 19,
    topics: [
      { label: 'Agentic Tool-Use Planning, LLMs', keywords: ['llm', 'agents', 'reasoning'] },
      { label: 'Vector Search & Hybrid RAG', keywords: ['rag', 'retrieval', 'embeddings'] },
      { label: 'Multilingual Summarization, NLP', keywords: ['nlp', 'multilingual', 'text'] },
      { label: 'Prompt Evaluation & Safety, LLMs', keywords: ['llm', 'evaluation', 'alignment'] },
      { label: 'Spoken Dialogue Systems, ASR', keywords: ['speech', 'asr', 'dialogue'] },
    ],
    guides: ['Dr. Meera Nair', 'Dr. Sneha Kulkarni', 'Prof. Siddharth Menon', 'Dr. Kavita Deshpande'],
    crossChoices: ['Prof. R. Iyer', 'Dr. S. Chatterjee'],
  },
  {
    domain: 'Computer Vision & Edge AI',
    count: 19,
    topics: [
      { label: 'Video Action Recognition, ViT', keywords: ['vision', 'video', 'vit'] },
      { label: 'LiDAR Sensor Fusion, Perception', keywords: ['vision', 'lidar', 'perception'] },
      { label: 'TinyML Quantized Detection, Edge AI', keywords: ['edge ai', 'tinyml', 'detection'] },
      { label: '3D Pose Estimation, Vision', keywords: ['vision', 'pose', '3d'] },
      { label: 'Radiology Segmentation, Medical AI', keywords: ['imaging', 'segmentation', 'radiology'] },
    ],
    guides: ['Prof. Vikram Rao', 'Dr. T. Banerjee', 'Dr. Aarohi Sengupta', 'Prof. Harshvardhan Joshi'],
    crossChoices: ['Dr. Ananya Sen', 'Dr. R. Bose'],
  },
  {
    domain: 'Distributed & Cloud Systems',
    count: 17,
    topics: [
      { label: 'Serverless Wasm Runtimes, Rust', keywords: ['serverless', 'rust', 'wasm'] },
      { label: 'Raft Log Replication, Storage', keywords: ['consensus', 'raft', 'storage'] },
      { label: 'Zero-Trust Service Mesh, Cloud', keywords: ['zero trust', 'cloud', 'security'] },
      { label: 'Kafka Stream Partitioning, Systems', keywords: ['kafka', 'distributed', 'systems'] },
      { label: 'Kubernetes Autoscaling, Go', keywords: ['kubernetes', 'go', 'cloud'] },
    ],
    guides: ['Dr. Arvind Kulkarni', 'Prof. Priya Joshi', 'Dr. Rajeshwari Pillai', 'Prof. Nikhil Bhatnagar'],
    crossChoices: ['Prof. R. Iyer', 'Dr. Shalini Verma'],
  },
  {
    domain: 'Biomedical & Graph ML',
    count: 16,
    topics: [
      { label: 'Protein Structure Graph Modeling', keywords: ['protein', 'genomics', 'graph'] },
      { label: 'EHR Patient Trajectory Graphs', keywords: ['ehr', 'clinical', 'graph'] },
      { label: 'Survival Risk Modeling, Healthcare', keywords: ['survival', 'healthcare', 'biomedical'] },
      { label: 'Combinatorial Drug-Target GNNs', keywords: ['gnn', 'biomedical', 'optimization'] },
      { label: 'ICU Time-Series Forecasting', keywords: ['time series', 'clinical', 'ecg'] },
    ],
    guides: ['Dr. Ananya Sen', 'Dr. S. Chatterjee', 'Dr. Devika Krishnan', 'Prof. Pranab Mukherjee'],
    crossChoices: ['Dr. T. Banerjee', 'Dr. Shalini Verma'],
  },
  {
    domain: 'Data & Analytics',
    count: 13,
    topics: [
      { label: 'Lakehouse Query Optimization, SQL', keywords: ['lakehouse', 'sql', 'data'] },
      { label: 'Real-Time Fraud Anomaly Detection', keywords: ['anomaly', 'streaming', 'analytics'] },
      { label: 'Automated ETL Lineage, Spark', keywords: ['etl', 'spark', 'data'] },
      { label: 'Warehouse Compaction, Analytics', keywords: ['warehouse', 'data', 'analytics'] },
    ],
    guides: ['Prof. R. Iyer', 'Dr. Shalini Verma'],
    crossChoices: ['Dr. Arvind Kulkarni', 'Dr. S. Chatterjee'],
  },
  {
    domain: 'Quantum Computing',
    count: 8,
    topics: [
      { label: 'Surface Code Error Mitigation, Qiskit', keywords: ['quantum', 'error correction', 'qiskit'] },
      { label: 'Photonic Quantum Circuit Simulation', keywords: ['photonic', 'quantum', 'circuits'] },
      { label: 'Quantum Kernel Classifiers, QML', keywords: ['quantum ml', 'quantum', 'circuits'] },
      { label: 'Post-Quantum Lattice Cryptography', keywords: ['quantum', 'cryptography', 'qiskit'] },
    ],
    guides: ['Dr. K. Verma', 'Dr. Abhinav Tiwari'],
    crossChoices: ['Dr. S. Chatterjee', 'Prof. Priya Joshi'],
  },
  {
    domain: 'Embedded Systems & RTOS',
    count: 8,
    topics: [
      { label: 'Deterministic RTOS Scheduling, ARM', keywords: ['rtos', 'embedded', 'firmware'] },
      { label: 'ROS2 SLAM Navigation, Robotics', keywords: ['robotics', 'ros', 'control'] },
      { label: 'FPGA Matrix Multiply Accelerator', keywords: ['fpga', 'verilog', 'embedded'] },
      { label: 'Ultra-Low-Power BLE Sensor Nodes', keywords: ['iot', 'microcontroller', 'embedded'] },
    ],
    guides: ['Dr. R. Bose', 'Prof. M. Deshmukh'],
    crossChoices: ['Prof. Harshvardhan Joshi', 'Prof. Vikram Rao'],
  },
];

function buildExtraStudents(): StudentProfile[] {
  const extras: StudentProfile[] = [];
  let seq = 0;

  for (const tpl of EXTRA_DOMAIN_TEMPLATES) {
    for (let i = 0; i < tpl.count; i++) {
      const id = 41 + seq;
      const first = FIRST_NAMES[seq % FIRST_NAMES.length];
      const last = LAST_NAMES[(seq * 7 + 3) % LAST_NAMES.length];
      const name = `${first} ${last}`;
      const topic = tpl.topics[i % tpl.topics.length];

      // Realistic CGPA distribution from 7.2 to 9.5; keep last 2 of Quantum/Embedded lower so bottlenecks are intuitive
      let cgpa = Number((7.4 + ((seq * 17) % 21) * 0.1).toFixed(1));
      if (
        (tpl.domain === 'Quantum Computing' || tpl.domain === 'Embedded Systems & RTOS') &&
        i >= tpl.count - 2
      ) {
        cgpa = Number((7.2 + (i % 2) * 0.1).toFixed(1));
      }

      const gLen = tpl.guides.length;
      const g1 = tpl.guides[i % gLen];
      const g2 = tpl.guides[(i + 1) % gLen];
      const g3 =
        gLen > 2
          ? tpl.guides[(i + 2) % gLen]
          : tpl.crossChoices[i % tpl.crossChoices.length];

      // For ~25% of non-bottleneck students, swap in a cross-domain 1st choice so weight tuning shifts matches!
      let choices: [string, string, string] = [g1, g2, g3];
      if (
        i % 4 === 3 &&
        tpl.domain !== 'Quantum Computing' &&
        tpl.domain !== 'Embedded Systems & RTOS'
      ) {
        choices = [tpl.crossChoices[i % tpl.crossChoices.length], g1, g2];
      }

      extras.push({
        id,
        name,
        cgpa,
        interests: topic.label,
        interestKeywords: topic.keywords,
        domainGroup: tpl.domain,
        choices,
      });
      seq++;
    }
  }

  return extras;
}

export const INITIAL_STUDENTS: StudentProfile[] = [
  ...CORE_STUDENTS,
  ...buildExtraStudents(),
];
