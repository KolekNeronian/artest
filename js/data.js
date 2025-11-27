// --- Data Structure ---

export const servers = [
    { id: 'us-east', name: 'US East (HQ)', status: 'Online', latency: '24ms' },
    { id: 'eu-cent', name: 'Europe Central', status: 'Online', latency: '112ms' },
    { id: 'asia-pac', name: 'Asia Pacific', status: 'Maintenace', latency: '—' }
];

export const folders = [
    { id: 'f1', name: 'Hydraulics', icon: 'droplets', count: 3 },
    { id: 'f2', name: 'Electrical', icon: 'zap', count: 2 },
    { id: 'f3', name: 'Robotics', icon: 'bot', count: 1 },
    { id: 'f4', name: 'Emergency', icon: 'siren', count: 1 }
];

export const guides = [
    // Hydraulics
    {
        id: 101,
        folderId: 'f1',
        title: "Series 4 Pump",
        subtitle: "Weekly Maintenance",
        image: "https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?auto=format&fit=crop&w=800&q=80",
        status: "Pending",
        description: "Comprehensive weekly maintenance procedure for the Series 4 Hydraulic Pump. This process ensures optimal performance and prevents premature wear. Includes pressure valve inspection, reservoir level checks, and output alignment verification.",
        dateCreated: "2024-01-15T10:30:00Z",
        author: "Engineering Team",
        version: "2.1.0",
        lastModified: "2024-03-20T14:15:00Z",
        tags: ["maintenance", "weekly", "hydraulics", "pump"],
        isOffline: false,
        steps: [
            { 
                title: "Pressure Valve Inspection", 
                text: "Locate the primary release valve on the dorsal side. Visually inspect for seal degradation or oil leakage. Ensure the gauge reads zero before proceeding.",
                x: 30, y: 40 
            },
            { 
                title: "Reservoir Check", 
                text: "Check the hydraulic fluid levels against the sight glass markers. If below the minimum line, refill with ISO 46 hydraulic oil only.",
                x: 50, y: 60 
            },
            { 
                title: "Output Alignment", 
                text: "Verify the output flange is aligned within 0.5mm tolerance. Tighten mounting bolts to 45Nm torque if vibration looseness is detected.",
                x: 65, y: 50 
            }
        ]
    },
    {
        id: 102,
        folderId: 'f1',
        title: "Valve Assembly Type-B",
        subtitle: "Seal Replacement",
        image: "https://images.unsplash.com/photo-1531297461136-82lw9z1.jpg?auto=format&fit=crop&w=800&q=80",
        status: "Routine",
        description: "Step-by-step guide for replacing seals in the Type-B valve assembly. This procedure requires isolation of the hydraulic flow and careful removal of the protective casing.",
        dateCreated: "2024-02-10T09:00:00Z",
        author: "Maintenance Team",
        version: "1.5.2",
        lastModified: "2024-03-15T11:20:00Z",
        tags: ["repair", "seal", "valve", "hydraulics"],
        isOffline: false,
        steps: [
            { title: "Isolate Flow", text: "Turn the upstream isolation handle 90 degrees clockwise.", x: 40, y: 50 },
            { title: "Remove Casing", text: "Unscrew the four hex bolts retaining the protective casing.", x: 50, y: 50 }
        ]
    },
    // Electrical
    {
        id: 201,
        folderId: 'f2',
        title: "Switch Rack Config",
        subtitle: "Port Setup",
        image: "https://images.unsplash.com/photo-1558494949-ef526b0042a0?auto=format&fit=crop&w=800&q=80",
        status: "Urgent",
        description: "Configuration procedure for setting up network switch rack ports. Includes fiber optic connection setup, link verification, and LED status interpretation. Critical for maintaining network connectivity.",
        dateCreated: "2024-01-20T13:45:00Z",
        author: "IT Infrastructure Team",
        version: "3.0.1",
        lastModified: "2024-03-25T16:30:00Z",
        tags: ["network", "configuration", "fiber", "electrical"],
        isOffline: false,
        steps: [
            { 
                title: "Identify Uplink", 
                text: "Locate SFP+ Port 1. It is labeled with a blue bezel. Ensure the dust cover is removed before insertion.", 
                x: 45, y: 55 
            },
            { 
                title: "Connect Fiber", 
                text: "Insert the LC fiber connector until it clicks. Avoid bending the cable radius below 30mm.", 
                x: 55, y: 55 
            },
            { 
                title: "Verify Link", 
                text: "Observe the status LED. A solid green light indicates a 10Gbps link is established. Flashing amber indicates a negotiation error.", 
                x: 50, y: 35 
            }
        ]
    },
    {
        id: 202,
        folderId: 'f2',
        title: "Transformer Unit",
        subtitle: "Annual Inspection",
        image: "https://images.unsplash.com/photo-1498084393753-b411b2d26b34?auto=format&fit=crop&w=800&q=80",
        status: "Routine",
        description: "Annual safety inspection for the main transformer unit. Includes temperature monitoring, visual inspection, and performance verification.",
        dateCreated: "2024-01-05T08:00:00Z",
        author: "Safety Team",
        version: "1.2.0",
        lastModified: "2024-01-05T08:00:00Z",
        tags: ["inspection", "annual", "transformer", "safety"],
        isOffline: false,
        steps: [
            { title: "Check Temp", text: "Verify temp is below 60C", x: 50, y: 50 }
        ]
    },
    // Robotics
    {
        id: 301,
        folderId: 'f3',
        title: "Arm Calibration",
        subtitle: "Axis Zeroing",
        image: "https://images.unsplash.com/photo-1565514020176-892eb98af38f?auto=format&fit=crop&w=800&q=80",
        status: "Critical",
        description: "Critical calibration procedure for robotic arm axis zeroing. This process ensures precise positioning and must be performed after any maintenance or power loss. Includes brake release, marker alignment, and servo engagement.",
        dateCreated: "2024-02-01T10:00:00Z",
        author: "Robotics Team",
        version: "4.2.1",
        lastModified: "2024-03-18T09:15:00Z",
        tags: ["calibration", "robotics", "critical", "precision"],
        isOffline: false,
        steps: [
            { 
                title: "Release Brake", 
                text: "Manually release the brake on Axis 1 using the pendant controller override.", 
                x: 40, y: 70 
            },
            { 
                title: "Align Markers", 
                text: "Jog the arm until the white arrows on the joint align perfectly. Precision must be within 1mm.", 
                x: 50, y: 50 
            },
            { 
                title: "Engage Servos", 
                text: "Re-engage servo power and run the verification script 'CALIB_01' from the terminal.", 
                x: 60, y: 40 
            }
        ]
    },
    // Emergency
    {
        id: 401,
        folderId: 'f4',
        title: "Fire Control Panel",
        subtitle: "Reset Procedure",
        image: "https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=800&q=80",
        status: "Emergency",
        description: "Emergency reset procedure for the fire control panel system. Use only after confirming the area is safe and the alarm source has been addressed. Includes alarm acknowledgment, zone verification, and system reset.",
        dateCreated: "2024-01-10T07:00:00Z",
        author: "Safety Team",
        version: "1.0.0",
        lastModified: "2024-01-10T07:00:00Z",
        tags: ["emergency", "fire", "safety", "reset"],
        isOffline: false,
        steps: [
            { title: "Acknowledge Alarm", text: "Press the yellow 'ACK' button to silence the audible siren.", x: 50, y: 60 },
            { title: "Verify Zone", text: "Check the LCD display to identify the triggered zone.", x: 50, y: 40 },
            { title: "System Reset", text: "Once area is clear, press and hold 'System Reset' for 3 seconds.", x: 70, y: 70 }
        ]
    }
];

