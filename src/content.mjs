// Edit profile and project case studies here. Posts and books live under content/.
export const profile = {
  name: "Tanmai Raghava",
  bio: "I study computer science at IIT Kharagpur. I’m interested in machine learning, the engineering behind intelligent systems, the craft of building software, and the ideas I encounter away from a screen.",
  role: "Computer Science · IIT Kharagpur",
  next: "Incoming AI/ML intern at Fidelity Investments",
  github: "https://github.com/N-T-Raghava",
  linkedin: "https://www.linkedin.com/in/tanmai-raghava", email: "tanmairaghav3836@gmail.com"
};
export const projects = [
  {
    slug:"natquery", title:"NatQuery", kind:"Systems & AI", year:"2026",
    intro:"A security-aware natural language to SQL system for PostgreSQL.",
    description:"An NL-to-SQL pipeline that turns natural language questions into validated, policy-aware database queries. The guiding idea is simple: the model proposes; the system disposes.",
    tags:["LLMs","PostgreSQL","Security"], featured:true,
    link:"https://github.com/N-T-Raghava/NatQuery", linkLabel:"GitHub repository",
    metrics:[["45.6%","Official execution accuracy · BIRD Mini-Dev"],["0","Leaks or writes in the security evaluation"],["511/511","Must-refuse queries refused"]],
    sections:[
      ["The problem","Natural language interfaces make databases more accessible, but executing model-generated SQL directly can create serious security and reliability issues. NatQuery explores how to keep the flexibility of LLMs while enforcing database-level constraints."],
      ["The approach","The pipeline extracts schemas, constructs prompts, validates SQL before execution, and applies role-aware policy checks. A bounded correction loop repairs invalid queries; execution, cost analysis and audit logging make the process observable."],
      ["Evaluation","On BIRD Mini-Dev, the final benchmark used 500 questions across 11 databases. Official execution accuracy was 45.6%, with tolerant accuracy of 50.6% and a median latency of 1.08 seconds. The security track evaluated three roles across 560 runs, with no leaks or writes."],
      ["What I explored","Guardrails are a systems engineering problem, not just a prompting problem. Reliable interfaces need to make failure cases visible, enforce policies independently, and be evaluated under both ordinary and adversarial inputs."]
    ]
  },
  {
    slug:"mlvern", title:"mlvern", kind:"Open source", year:"2026",
    intro:"A lightweight, open-source machine learning experiment tracker.",
    description:"A Python experiment tracking project designed to make ML experiments easier to record, compare, and reproduce.",
    tags:["Python","MLOps","Open source"],featured:true,
    link:"https://github.com/N-T-Raghava/ml-vern",linkLabel:"GitHub repository",
    metrics:[["v0.2.0","Release milestone"],["91%","Reported test coverage"],["3k+","Reported downloads"]],
    sections:[
      ["The problem","Tracking a series of machine learning experiments becomes difficult when configurations, results and artifacts are spread across notebooks and logs."],
      ["The approach","mlvern aims to make recording an experiment straightforward, without losing the structure needed to revisit and compare results."],
      ["Engineering","The project includes tests, type checking, security checks, continuous integration and documentation to support maintainability."],
      ["What I explored","Building an open-source tool means paying attention to the experience of the next person who uses it: documentation, interfaces, reproducibility and the small details of a release."]
    ]
  },
  {
    slug:"less-implementation", title:"LESS Implementation", kind:"Research",year:"2026",
    intro:"Gradient-based data selection for efficient LLM instruction tuning.",
    description:"Implemented Low-rank Gradient Similarity Search (LESS), a method for selecting useful instruction-tuning examples using projected gradient similarity.",
    tags:["LLMs","PyTorch","Research"],featured:true,
    metrics:[["9,000","Candidate examples"],["450","Top 5% selected"],["41.95%","LESS-selected MMLU accuracy"]],
    sections:[
      ["The problem","Does selecting a small, relevant subset of training data produce better adaptation than a random subset or even a larger training set?"],
      ["The approach","The implementation uses Qwen2.5-1.5B with LoRA adaptation, projected gradients, and a candidate instruction dataset. The target is MMLU across its subjects. Projected gradient similarity ranks candidate examples against the target task."],
      ["Results","In the recorded 1.5B experiment, base accuracy was 46.72%, Random-450 was 37.69%, Full-9000 was 40.19%, and LESS-450 was 41.95%. LESS performed better than the full and random fine-tuning sets, although none exceeded the base model."],
      ["What I explored","The experiment reinforced the importance of data selection, baseline comparisons and careful reporting. A better result among fine-tuned models does not necessarily mean improvement over the original base model."]
    ]
  }
];
