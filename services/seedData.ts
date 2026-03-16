import { Course } from '../types';
import { BookOpenIcon, LightBulbIcon, PresentationChartLineIcon, GlobeAltIcon } from '../components/icons';

export const seedCourses: Course[] = [
  {
    id: 'course-jet-101',
    title: 'The Just Energy Transition 101',
    description: "An introduction to the principles, challenges, and opportunities of the Just Energy Transition, with a focus on the South African context.",
    icon: GlobeAltIcon,
    price: 100,
    currency: 'ZAR',
    modules: [
      {
        id: 'jet-m1-intro',
        title: 'What is the Just Energy Transition?',
        type: 'text',
        headerImageUrl: 'https://www.dloskillsinitiative.com/wp-content/uploads/2025/02/0G9A0722-1-1024x683.jpg',
        introScript: "Welcome! In this first module, we're going to explore a really important idea: the Just Energy Transition. Let's find out what it's all about.",
        content: `A Just Energy Transition (JET) represents a crucial shift from a fossil fuel-based energy system to one that is more sustainable, utilising renewable energy sources such as solar, wind, and hydropower. 
        <br><br>
        But it’s not just about changing technologies; it's a vision for a future where the move to clean energy is fair, equitable, and benefits <strong>all</strong> members of society.
        <br><br>
        <div class="p-4 bg-blue-50 border border-blue-200 rounded-lg mt-4">
          <p class="font-bold text-blue-800">🤔 Zizi's Quick Question:</p>
          <p class="text-blue-700">Before we dive in, what does the word "just" mean to you in this context? Keep that in mind as we go through the modules!</p>
        </div>`
      },
      {
        id: 'jet-m2-pillars',
        title: 'The Pillars of a Just Transition',
        type: 'text',
        headerImageUrl: 'https://images.pexels.com/photos/8867253/pexels-photo-8867253.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2',
        introScript: "Okay, let's build on what we've learned. The Just Energy Transition stands on five key pillars. Let's break them down together.",
        content: `The Just Energy Transition is built on five key pillars:
        <ul class="list-disc pl-5 space-y-3 mt-4">
            <li><strong>Equitable Access To Energy:</strong> The transition to renewable energy must be fair for all members of society, ensuring that all people, particularly marginalized communities, have access to clean, affordable, and reliable energy.</li>
            <li><strong>Environmental Justice:</strong> This involves addressing environmental injustices, where certain communities have been disproportionately affected by pollution from fossil fuel industries.</li>
            <li><strong>Job Creation & Workforce Transition:</strong> A core component is upskilling and providing new skills to workers who might lose jobs in fossil fuel industries, helping them transition to jobs in the renewable energy sector.</li>
            <li><strong>Reducing Inequalities:</strong> The transition must address social and economic inequalities. The benefits must be distributed fairly across different social groups, ensuring that those most affected by climate change, such as low-income communities, are prioritized and supported.</li>
            <li><strong>Community Involvement:</strong> It is essential to engage local communities in key elements of the decision-making process, ensuring that they benefit from the transition either through equity participation or broader projects that are beneficial to the community.</li>
        </ul>
        <br><br>
        <div class="p-4 bg-yellow-50 border border-yellow-200 rounded-lg mt-4">
          <p class="font-bold text-yellow-800">💡 Fun Fact:</p>
          <p class="text-yellow-700">The term "Just Transition" was first coined by North American trade unions in the 1990s to protect workers affected by environmental protection policies. It's since grown to include communities and social justice on a global scale!</p>
        </div>`
      },
      {
        id: 'jet-m3-video',
        title: 'Video: Clean Tech Mining',
        type: 'video',
        headerImageUrl: 'https://images.pexels.com/photos/4320473/pexels-photo-4320473.jpeg',
        content: "The minerals used in clean technology, like cobalt for batteries, are crucial for the energy transition. However, the mining of these resources raises its own set of 'just transition' questions. Watch this video to understand the complexities and the human side of the clean tech supply chain.",
        videoUrl: 'https://www.youtube.com/watch?v=ipOeH7GW0M8',
      },
      {
        id: 'jet-m4-quiz1',
        title: 'Quiz 1: Clean Tech & The Just Transition',
        type: 'interactive',
        headerImageUrl: 'https://images.pexels.com/photos/9875423/pexels-photo-9875423.jpeg',
        content: "After watching the video and considering the pillars of a JET, let's check your understanding of the complex issues surrounding resource extraction.",
        interactivePrompt: {
          type: 'quiz',
          questions: [
            {
              id: 'q1-scenario',
              type: 'scenario',
              scenario: 'The video shows informal mining for cobalt, a key component in batteries for electric cars and electronics. The mined resources are primarily exported for processing and manufacturing in developed countries in the "Global North."',
              questionText: 'Based on this scenario and the principles of a Just Energy Transition, who primarily benefits from the economic value chain of the final products?',
              options: [
                'The local miners and their communities, through fair wages and development.',
                'The Democratic Republic of Congo (DRC) government, through taxes and royalties.',
                'Consumers and corporations in the "Global North" where the technology is sold.',
                'Neighboring African countries who process the raw materials.'
              ],
              correctAnswer: 'Consumers and corporations in the "Global North" where the technology is sold.'
            }
          ]
        }
      },
      {
        id: 'jet-m5-context',
        title: "JET in the South African Context",
        type: 'text',
        headerImageUrl: 'https://images.pexels.com/photos/256007/pexels-photo-256007.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2',
        introScript: "Now, let's bring this conversation home and look at what the Just Energy Transition means specifically for South Africa. This is where things get really interesting.",
        content: `
        <h4 class="font-bold text-xl mt-4 mb-2">What is South Africa's Energy Mix?</h4>
        Coal still dominates the South African energy mix. <strong>80% of the electricity currently produced in South Africa is from coal.</strong> The contribution of renewable energy technologies (wind, solar PV and CSP) is less than 10%.
        <br><br>
        <h4 class="font-bold text-xl mt-4 mb-2">Mpumalanga's Coal Sector</h4>
        Mpumalanga is the capital of South Africa's coal industry. The province is central to the nation's energy production and economy.
        <ul class="list-disc pl-5 space-y-2 mt-2">
            <li>It has extensive coal reserves and accounts for <strong>83% of South Africa's coal production</strong>.</li>
            <li>It is home to 12 of South Africa's coal-fired power stations.</li>
            <li><strong>22 GW of coal-fired power capacity</strong> is scheduled for retirement before 2035.</li>
            <li>The mining sector accounts for <strong>1/4 of all economic activity</strong> in the province.</li>
            <li>Nearly <strong>91,000 people</strong> are employed by the coal sector in South Africa.</li>
        </ul>
        <p class="mt-4">The upcoming retirement of coal plants makes a 'just' approach to the transition absolutely critical for this region.</p>
        <div class="p-4 bg-green-50 border border-green-200 rounded-lg mt-6">
          <p class="font-bold text-green-800">😂 Zizi's Joke Time:</p>
          <p class="text-green-700">Why did the coal power plant break up with the wind turbine? Because it said, "You're not my type, you're always blowing hot and cold!"</p>
        </div>`
      },
      {
        id: 'jet-m6-implementation',
        title: 'How is South Africa Implementing JET?',
        type: 'text',
        headerImageUrl: 'https://images.pexels.com/photos/414837/pexels-photo-414837.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2',
        introScript: "It's one thing to talk about a Just Transition, but how is it actually being put into practice? In this module, we'll look at the real-world steps South Africa is taking.",
        content: `South Africa has adopted the Just Energy Transition as part of its broader National Development Plan and its Nationally Determined Contributions (NDC) under the Paris Agreement. Key implementation strategies include:
        <br><br>
        <ul class="list-disc pl-5 space-y-3 mt-2">
            <li><strong>Eskom's Transition Plan:</strong> Eskom, the state-owned electricity supplier, is gradually phasing out old and inefficient coal-fired power plants while investing in renewable energy and ensuring displaced workers receive support and retraining.</li>
            <li><strong>Building Renewable Infrastructure:</strong> The country is actively building new wind, solar, and hydroelectric projects to replace coal-based energy generation.</li>
            <li><strong>REIPPPP:</strong> South Africa is expanding its renewable capacity under the Renewable Energy Independent Power Producer Procurement Programme (REIPPPP). This is a competitive tender process to facilitate private sector investment into grid-connected renewable energy. To date, <strong>11,904MW</strong> of projects have been procured, with <strong>6,106MW</strong> of those now online.</li>
            <li><strong>Distributed Generation:</strong> There are also efforts to increase smaller, decentralized energy solutions like solar rooftops, particularly in rural and underserved communities.</li>
        </ul>`
      },
      {
        id: 'jet-m7-stakeholders',
        title: 'Key Stakeholders in Renewable Energy Projects',
        type: 'text',
        headerImageUrl: 'https://images.pexels.com/photos/3184423/pexels-photo-3184423.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2',
        introScript: "Big projects like power plants have a lot of moving parts and key players. Let's get to know the main stakeholders involved in making renewable energy projects happen.",
        content: `A private power transaction involves several key players:
        <br><br>
        <ul class="list-disc pl-5 space-y-2 mt-4">
            <li><strong>PROJECT COMPANY:</strong> An independent legal entity created solely for the specific power project, separating its liabilities and assets from the parent company. This entity develops the project.</li>
            <li><strong>FUNDER:</strong> Parties that provide financing, including debt providers (like commercial banks, development finance institutions) and equity providers (like private equity and infrastructure funds). They lend money to the Project Company.</li>
            <li><strong>EPC and O&M COMPANY:</strong> The EPC (Engineering, Procurement, and Construction) company is responsible for the design and construction of the facility. The O&M (Operations and Maintenance) company operates it after construction. They are contracted by the Project Company.</li>
            <li><strong>OFFTAKER:</strong> The buyer of the electricity produced by the facility (e.g., Eskom or a private company). They enter into a power purchase agreement (PPA) to buy the power for a defined period. The Project Company sells power to them.</li>
        </ul>`
      },
      {
        id: 'jet-m8-jobcreation',
        title: 'Job Creation in Renewables',
        type: 'text',
        headerImageUrl: 'https://images.pexels.com/photos/433308/pexels-photo-433308.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2',
        introScript: "One of the biggest promises of the energy transition is new jobs. But what's the real story? Let's take a closer look at job creation in the renewable energy sector.",
        content: `A key promise of JET is job creation, but the reality is complex. Unemployment remains a critical issue, with South Africa's official rate at <strong>31.9% in Q3 2023</strong>.
        <br><br>
        While thousands of jobs may be created during the construction phase of renewable projects, these are often temporary. The number of long-term, local jobs is a primary concern for communities.
        <br><br>
        For example, based on data from Michigan, a 200MW windfarm would likely bring only <strong>14-22 long-term full-time equivalent (FTE) jobs</strong> to the community. This highlights the challenge of replacing the large number of long-term jobs found in the coal sector.`
      },
      {
        id: 'jet-m9-quiz2',
        title: 'Quiz 2: Job Creation & Stakeholders',
        type: 'interactive',
        headerImageUrl: 'https://images.pexels.com/photos/3184465/pexels-photo-3184465.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2',
        content: 'Consider the practical aspects of job creation and project roles when comparing renewable energy projects to traditional coal power plants.',
        interactivePrompt: {
          type: 'quiz',
          questions: [
            {
              id: 'q2-mcq',
              type: 'mcq',
              questionText: 'In a typical private renewable energy project, which entity is responsible for buying the generated electricity under a Power Purchase Agreement (PPA)?',
              options: ['Funder', 'EPC Company', 'Project Company', 'Offtaker'],
              correctAnswer: 'Offtaker'
            },
            {
              id: 'q2-tf',
              type: 'true-false',
              questionText: 'Construction jobs in renewable energy projects are typically permanent, long-term positions.',
              correctAnswer: false
            },
            {
              id: 'q2-fill',
              type: 'fill-blank',
              questionText: 'The program in South Africa that facilitates private sector investment in renewable energy is called the REIPPPP, which stands for Renewable Energy Independent Power Producer ______ Programme.',
              correctAnswer: 'Procurement'
            }
          ]
        }
      },
      {
        id: 'jet-m10-valuechains',
        title: 'Coal vs. Renewable Energy Value Chains',
        type: 'text',
        headerImageUrl: 'https://images.pexels.com/photos/4483610/pexels-photo-4483610.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2',
        introScript: "To really understand the opportunities, we need to look at the value chain – that's the whole process from start to finish. Let's compare the value chains for coal and for renewable energy.",
        content: `Understanding the value chain for both coal and renewables is key to seeing where jobs and opportunities lie.
        <br><br>
        <h4 class="font-bold text-lg mt-4 mb-2">Coal Value Chain</h4>
        <ol class="list-decimal pl-5 space-y-1 mt-2">
            <li><strong>Exploration and Mining:</strong> Identifying and extracting coal from the earth.</li>
            <li><strong>Transportation:</strong> Moving coal from the mine to processing plants and power plants.</li>
            <li><strong>Processing:</strong> Cleaning and preparing coal for combustion (crushing, washing).</li>
            <li><strong>Combustion & Electricity Generation:</strong> Burning coal to create steam, which drives turbines.</li>
            <li><strong>Transmission & Distribution:</strong> Transmitting electricity through the grid to end-users.</li>
        </ol>
        <br>
        <h4 class="font-bold text-lg mt-4 mb-2">Renewable Energy Value Chain</h4>
        <ol class="list-decimal pl-5 space-y-1 mt-2">
            <li><strong>Resource Assessment:</strong> Evaluating the potential of sun or wind in a location.</li>
            <li><strong>Manufacturing and Installation:</strong> Engineering and production of components (panels, turbines) and construction of the plant.</li>
            <li><strong>Operations and Maintenance:</strong> Operating and maintaining the plant.</li>
            <li><strong>Electricity Generation:</strong> Power generation from the renewable source.</li>
            <li><strong>Transmission & Distribution:</strong> Transmitting electricity through the grid to end-users.</li>
        </ol>
        `
      },
      {
        id: 'jet-m11-opportunities',
        title: 'Are We Creating Enough Opportunities?',
        type: 'text',
        headerImageUrl: 'https://images.pexels.com/photos/7245340/pexels-photo-7245340.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2',
        introScript: "With a new value chain comes new opportunities. But are we creating enough of them right here at home? Let's investigate.",
        content: `
         <h4 class="font-bold text-lg mt-4 mb-2">Challenges in Local Manufacturing</h4>
        Despite efforts, there are several challenges to scaling up local manufacturing in the renewable energy sector. For instance, South Africa imported <strong>R17.5 billion</strong> in solar panels from China in 2023. Key challenges include:
        <ul class="list-disc pl-5 space-y-2 mt-2">
            <li><strong>Economies of Scale:</strong> Local manufacturing may not be large enough to compete with global production, leading to higher costs.</li>
            <li><strong>Supply Chain Issues:</strong> Sourcing raw materials and specialized components domestically remains difficult.</li>
            <li><strong>Policy and Regulatory Uncertainty:</strong> Delays in new procurement rounds can impact the long-term viability of local manufacturing plants.</li>
        </ul>
        <br>
         <h4 class="font-bold text-lg mt-4 mb-2">Supportive Policies and Initiatives</h4>
        The South African government has implemented various policies to support local manufacturing:
        <ul class="list-disc pl-5 space-y-2 mt-2">
            <li><strong>Local Content Requirements:</strong> The REIPPPP has requirements that encourage developers to source components from local manufacturers.</li>
            <li><strong>Industrialization Strategy:</strong> The government's broader strategy to stimulate the manufacturing sector has been beneficial.</li>
            <li><strong>Skills Development:</strong> The government and private sector are working to develop a skilled workforce through training programs and partnerships.</li>
        </ul>
        `
      },
      {
        id: 'jet-m12-reflection',
        title: 'Reflection: Your Role in the JET',
        type: 'interactive',
        headerImageUrl: 'https://images.pexels.com/photos/7249186/pexels-photo-7249186.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2',
        content: 'You\'ve learned about the pillars of the Just Energy Transition and the challenges ahead. Now, take a moment to reflect on what it means personally.',
        interactivePrompt: {
          type: 'quiz',
          questions: [
            {
              id: 'reflection-1',
              type: 'reflection',
              questionText: 'In one or two sentences, explain why ensuring "equitable access to energy" is a critical pillar of the Just Energy Transition.',
              validationKeywords: ['fairness', 'all people', 'communities', 'affordability', 'marginalized', 'access']
            }
          ]
        }
      },
      {
        id: 'jet-m13-sectorforme',
        title: 'Is the Renewable Energy Sector For Me?',
        type: 'text',
        headerImageUrl: 'https://www.dloskillsinitiative.com/wp-content/uploads/2025/02/0G9A0968-1-scaled.jpg',
        introScript: "You might be wondering, 'Is there a place for me in this new energy sector?' Well, you might be surprised! Let's explore the wide range of roles available.",
        content: `Many people believe the renewable energy sector is reserved for engineers and highly skilled people. However, there are opportunities for everyone, from a videographer to a construction manager.
        <br><br>
        Remember, most of these plants are built in remote locations, so services such as catering, telecommunications, logistics, and accommodation will be needed. The sector doesn't operate in a silo; it requires a wide range of service providers to support it. The following modules will break down these opportunities.`
      },
      {
        id: 'jet-m14-epcopportunities',
        title: 'Career Opportunities: Pre-Construction & Engineering',
        type: 'text',
        headerImageUrl: 'https://images.pexels.com/photos/3184328/pexels-photo-3184328.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2',
        introScript: "Alright, let's get specific. In this module, we're diving into the career opportunities available before and during the construction of a renewable energy plant.",
        content: `
        <h4 class="font-bold text-lg mt-4 mb-2">Pre-Construction</h4>
        <ul class="list-disc pl-5 space-y-2 mt-2">
            <li><strong>Feasibility Study:</strong> Assess site for solar potential, analyze regulatory requirements, estimate project costs.</li>
            <li><strong>Site Selection and Acquisition:</strong> Identify and acquire suitable land, ensure compliance with zoning regulations.</li>
            <li><strong>Community Engagement:</strong> Engage with local communities and stakeholders.</li>
            <li><strong>Financing and Financial Management:</strong> Manage project finances, budgeting, and cost control.</li>
            <li><strong>Legal and Contract Management:</strong> Manage contracts with suppliers and stakeholders.</li>
            <li><strong>Environmental and Safety Compliance:</strong> Ensure compliance with environmental regulations and implement safety protocols.</li>
        </ul>
        <br>
        <h4 class="font-bold text-lg mt-4 mb-2">Construction Engineering Services</h4>
        <ul class="list-disc pl-5 space-y-2 mt-2">
            <li><strong>Construction Management:</strong> Oversee the overall construction process.</li>
            <li><strong>Materials Management:</strong> Manage procurement and delivery of construction materials.</li>
            <li><strong>Design and Engineering:</strong> Develop detailed engineering plans for the solar power plant.</li>
            <li><strong>Site Supervision:</strong> Have engineers on-site to supervise construction activities.</li>
            <li><strong>Grid Code Compliance:</strong> Ensure the plant meets technical regulations to connect to the electrical grid.</li>
            <li><strong>Procurement:</strong> Source and purchase solar panels, inverters, and other equipment.</li>
            <li><strong>Commissioning:</strong> Test the solar power plant to ensure all systems are operating correctly.</li>
        </ul>
        `
      },
      {
        id: 'jet-m15-subcontractor',
        title: 'Career Opportunities: EPC Subcontractor Roles',
        type: 'text',
        headerImageUrl: 'https://www.dloskillsinitiative.com/wp-content/uploads/2025/02/0G9A0167-1-1-2048x1365.jpg',
        introScript: "The main construction company can't do it all alone! They rely on many subcontractors. Let's look at the specific roles and services that are needed on-site.",
        content: `
        <h4 class="font-bold text-lg mt-4 mb-2">Civil Works & Foundations</h4>
        <table class="min-w-full divide-y divide-gray-200 border my-4">
          <thead class="bg-gray-50">
            <tr>
              <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Civil Works</th>
              <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Foundations</th>
            </tr>
          </thead>
          <tbody class="bg-white divide-y divide-gray-200">
            <tr><td class="px-6 py-4">Initial clearing & Grubbing</td><td class="px-6 py-4">Inverter / O&M Building / Stringbox Foundations</td></tr>
            <tr><td class="px-6 py-4">Earthworks - Excavation</td><td class="px-6 py-4">Guard House Building Foundation</td></tr>
            <tr><td class="px-6 py-4">Fencing (barb wires, security gates)</td><td class="px-6 py-4">Water Storage Tank Foundation</td></tr>
            <tr><td class="px-6 py-4">Access & Internal Roads</td><td class="px-6 py-4">CCTV Camera Poles Foundation</td></tr>
            <tr><td class="px-6 py-4">Drainage System</td><td class="px-6 py-4">Inverter Centre & O&M Building Sidewalks</td></tr>
            <tr><td class="px-6 py-4">Trenching & Water Storage Tanks</td><td class="px-6 py-4">Guard House Building Sidewalk</td></tr>
          </tbody>
        </table>
        <br>
        <h4 class="font-bold text-lg mt-4 mb-2">Electrical Packages</h4>
        <ul class="list-disc pl-5 space-y-2 mt-2">
            <li><strong>Solar Panels (PV Modules)</strong></li>
            <li><strong>Mounting Structure Racking</strong></li>
            <li><strong>Inverters</strong> (Converts DC to AC)</li>
            <li><strong>DC & AC Combiner Boxes</strong></li>
            <li><strong>Transformers</strong></li>
            <li><strong>Grid Connection Equipment</strong> (inverters, relays, circuit breakers)</li>
            <li><strong>Power Conditioning Unit (PCU)</strong></li>
            <li><strong>Metering, Monitoring and Control Systems (SCADA)</strong></li>
            <li><strong>Cables, Wiring, and Grounding Equipment</strong></li>
        </ul>
        `
      },
      {
        id: 'jet-m16-om',
        title: 'Career Opportunities: O&M Subcontractor Roles',
        type: 'text',
        headerImageUrl: 'https://images.pexels.com/photos/5858237/pexels-photo-5858237.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2',
        introScript: "Once a plant is built, it needs to be taken care of. That's where Operations and Maintenance, or O&M, comes in. Let's explore the careers that keep these plants running smoothly.",
        content: `
        <h4 class="font-bold text-lg mt-4 mb-2">Preventative vs. Corrective Maintenance</h4>
        <table class="min-w-full divide-y divide-gray-200 border my-4">
          <thead class="bg-gray-50">
            <tr>
              <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Preventative Maintenance</th>
              <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Corrective Maintenance</th>
            </tr>
          </thead>
          <tbody class="bg-white divide-y divide-gray-200">
            <tr><td class="px-6 py-4"><strong>Regular Inspections:</strong> Visual checks for damage, wear, or degradation.</td><td class="px-6 py-4"><strong>Fault Identification:</strong> Using monitoring systems to detect faults in real-time.</td></tr>
            <tr><td class="px-6 py-4"><strong>Cleaning:</strong> Regular cleaning of panels to remove dust and debris.</td><td class="px-6 py-4"><strong>Emergency Response Plan:</strong> Having a clear plan for failures.</td></tr>
            <tr><td class="px-6 py-4"><strong>System Maintenance:</strong> Regular checks on inverters and tracking systems.</td><td class="px-6 py-4"><strong>Incident Reporting:</strong> Systematically documenting incidents and failures.</td></tr>
            <tr><td class="px-6 py-4"><strong>Performance Monitoring:</strong> Continuous monitoring to identify deviations from expected production.</td><td class="px-6 py-4"><strong>Prioritization of Repairs:</strong> Addressing critical failures first.</td></tr>
            <tr><td class="px-6 py-4"><strong>Vegetation Management:</strong> Trimming trees or vegetation that could obstruct sunlight.</td><td class="px-6 py-4"><strong>Inventory of Spare Parts:</strong> Maintaining critical spare parts for quick access.</td></tr>
             <tr><td class="px-6 py-4"><strong>Documentation:</strong> Keeping detailed records of all maintenance activities using a CMMS.</td><td class="px-6 py-4"><strong>Root Cause Analysis:</strong> Identifying underlying issues to prevent recurrence.</td></tr>
          </tbody>
        </table>
        `
      },
      {
        id: 'jet-m17-lowhanging',
        title: 'Career Opportunities: Other "Low Hanging Fruit"',
        type: 'text',
        headerImageUrl: 'https://images.pexels.com/photos/3861964/pexels-photo-3861964.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2',
        introScript: "It's not all about engineering and construction! There are so many other essential services needed to support these big projects. Let's uncover some of the 'low-hanging fruit' opportunities.",
        content: `Beyond the technical roles, a wide range of services are needed to support renewable energy projects, especially since they are often in remote locations.
        <br><br>
        <ul class="list-disc pl-5 space-y-2 mt-2 grid grid-cols-1 md:grid-cols-2">
            <li>Catering</li>
            <li>HR</li>
            <li>Legal services</li>
            <li>Financial Services (accounting, book-keeping, financial modelling)</li>
            <li>Marketing</li>
            <li>Security guard services</li>
            <li>Site cleaning services</li>
            <li>Site motor vehicle maintenance services</li>
            <li>Transportation services (for community outreach programs)</li>
            <li>Community Trust management services</li>
            <li>Event Planning and co-ordination services</li>
            <li>Photography and videography</li>
        </ul>
        `
      },
      {
        id: 'jet-m18-getstarted',
        title: 'How Do I Get Started?',
        type: 'text',
        headerImageUrl: 'https://images.pexels.com/photos/1181396/pexels-photo-1181396.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2',
        introScript: "Feeling inspired? I hope so! If you're ready to take the next step, this module will give you some practical advice on how to get started in the renewable energy sector.",
        content: `Ready to get involved? Here are some actionable steps you can take:
        <ul class="list-disc pl-5 space-y-2 mt-4">
            <li><strong>Join Industry Associations:</strong> Connect with organizations like SAPVIA (South African Photovoltaic Industry Association) and SAWEA (South African Wind Energy Association).</li>
            <li><strong>Attend Industry Events:</strong> Network with professionals and stay up-to-date with the latest trends.</li>
            <li><strong>Upskill Yourself:</strong> Look for skills and development incubators that focus on the renewable energy sector.</li>
            <li><strong>Network:</strong> Join relevant WhatsApp groups and build your online presence on professional platforms.</li>
        </ul>`
      },
      {
        id: 'jet-m19-future',
        title: 'Interactive: Create the Future',
        type: 'interactive',
        headerImageUrl: 'https://images.pexels.com/photos/325185/pexels-photo-325185.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2',
        content: "The energy transition isn't just about closing old plants; it's about building a new future. Based on what you've learned, create a short video that captures your vision for a green-powered community in Africa.",
        interactivePrompt: {
          type: 'video-gen',
          prompt: "Create a short, hopeful video of a thriving South African community in the year 2040, powered by renewable energy. Show a drone shot of solar panels on rooftops, kids playing in a green park with a wind turbine in the background, and people working in new, green jobs. The style should be sunny and optimistic."
        }
      },
    ]
  },
  {
    id: 'course-1',
    title: 'Introduction to Renewable Energy',
    description: 'Learn the fundamentals of solar, wind, and hydro power and their impact on Africa\'s future.',
    icon: LightBulbIcon,
    price: 100,
    currency: 'ZAR',
    modules: [
      {
        id: 'm1-1',
        title: 'Welcome to the Future of Energy',
        type: 'text',
        introScript: "Welcome! Let's begin our journey into the exciting world of renewable energy and discover how it's shaping Africa's future.",
        content: `Africa is at a pivotal moment. With abundant natural resources and a growing population, the continent has a unique opportunity to lead the world in sustainable energy. This course will introduce you to the core concepts of renewable energy. You will learn about the different types of renewable energy, how they work, and why they are so important for a sustainable future. We will explore solar power, harnessing the sun's energy; wind power, capturing the strength of the wind; and hydropower, utilizing the flow of water. By the end of this course, you'll have a strong foundation to build upon your green energy journey. Let's begin!`,
      },
      {
        id: 'm1-2',
        title: 'Solar Power Explained',
        type: 'text',
        introScript: "Next up, let's talk about the powerhouse of our continent – the sun! We'll explore how solar power works and its incredible potential for Africa.",
        content: `Solar power is the conversion of energy from sunlight into electricity. This is done using photovoltaic (PV) panels. When sunlight hits the PV panel, it creates an electric field across the layers of the panel, causing electricity to flow. It's a clean, abundant, and increasingly affordable source of energy. In Africa, with its vast sunny regions, solar power holds immense potential to provide electricity to remote communities and power economic growth without harming the environment.`,
      },
      {
        id: 'm1-3',
        title: 'The Power of Wind',
        type: 'text',
        introScript: "Now, let's shift our focus to another mighty force of nature: the wind. Find out how we can harness its power to generate clean electricity.",
        content: `Wind turbines work on a simple principle: instead of using electricity to make wind—like a fan—wind turbines use wind to make electricity. The wind turns the propeller-like blades of a turbine around a rotor, which spins a generator, which creates electricity. Large wind farms can power thousands of homes and businesses. Coastal regions and high-altitude areas in Africa are ideal locations for harnessing this powerful, clean energy source.`,
      },
    ],
  },
  {
    id: 'course-2',
    title: 'Digital Skills for Entrepreneurs',
    description: 'Master the essential digital tools to launch, manage, and grow your business in the modern economy.',
    icon: PresentationChartLineIcon,
    price: 100,
    currency: 'ZAR',
    modules: [
      { id: 'm2-1', title: 'Building Your Online Presence', type: 'text', introScript: "Ready to make your mark online? This module will guide you through creating a simple website and using social media to build your brand.", content: 'Learn how to create a simple website and manage social media.' },
      { id: 'm2-2', title: 'Introduction to Digital Marketing', type: 'text', introScript: "Let's explore how you can connect with your customers in the digital world. We'll cover the basics of online marketing to help your business grow.", content: 'Discover how to reach customers online through various marketing channels.' },
      { id: 'm2-3', title: 'Financial Tools for Small Business', type: 'text', introScript: "Managing your finances is key to success. In this module, we'll look at some handy digital tools to help you track your income and expenses.", content: 'Explore apps and software for tracking income and expenses.' },
    ],
  },
  {
    id: 'course-3',
    title: 'Green Project Management',
    description: 'Understand the principles of managing sustainable projects from ideation to completion.',
    icon: BookOpenIcon,
    price: 100,
    currency: 'ZAR',
    modules: [
      { id: 'm3-1', title: 'What is a Green Project?', type: 'text', introScript: "So, what exactly makes a project 'green'? Let's define our terms and set the stage for managing sustainable initiatives from start to finish.", content: 'Defining sustainability goals and project scope.' },
      { id: 'm3-2', title: 'Lifecycle Assessment', type: 'text', introScript: "Every project has an impact. Here, we'll learn how to analyze the full environmental footprint of a project, from beginning to end.", content: 'Analyzing the environmental impact of a project.' },
      { id: 'm3-3', title: 'Stakeholder Engagement', type: 'text', introScript: "A truly sustainable project involves everyone. Let's discuss how to effectively work with communities and partners to achieve the best outcomes.", content: 'Working with communities and partners for sustainable outcomes.' },
    ],
  },
];