\# ⚡ SkillFlip



> \*Your knowledge is your currency. Teach what you know. Learn what you don't.\*



\---



\## What is SkillFlip?



SkillFlip is a skill-exchange social platform where people connect by trading knowledge instead of money.



Every user registers with \*\*one skill they can teach\*\* and \*\*one skill they want to learn\*\*. The app then helps them discover others who need what they offer — and offer what they need. When two people agree to exchange lessons, that's a \*\*Flip\*\*.



No money. No marketplace. Just people helping each other grow.



\---



\## The Problem It Solves



Learning a new skill is expensive. A guitar tutor, a coding bootcamp, a cooking class — they all cost money most students don't have.



But everyone knows \*something\* valuable. A college student who knows Python might want to learn Spanish. A musician who plays guitar might want to learn photography. These people need each other — they just haven't met yet.



SkillFlip is where they meet.



\---



\## How It Works



1\. \*\*Register\*\* with your name, phone number, the skill you teach and the skill you want to learn

2\. \*\*Browse the Feed\*\* — scroll through other users' skill cards

3\. \*\*View a Profile\*\* — see what someone teaches and wants to learn

4\. \*\*Connect\*\* — call or WhatsApp them directly to arrange a Flip

5\. \*\*Rate\*\* — after a Flip, rate each other out of 5 stars

6\. \*\*Build Reputation\*\* — your star rating and flip count are visible to everyone, creating trust in the community



\---



\## Features



\- Profile with photo, skill offer, skill want

\- Scrollable discovery feed

\- Direct call and WhatsApp connect

\- 5-star rating system after each flip

\- Edit profile anytime

\- Reputation score visible on every card



\---



\## Vision



SkillFlip started as a small app for 5 friends. The long term vision is a global barter economy for knowledge — where a student in Kolkata can learn German from someone in Berlin in exchange for teaching them Bengali cooking.



Skills are the most democratically distributed resource in the world. Everyone has something to teach. SkillFlip just makes it easy to find your match.



\---



\## Tech Stack



| Layer | Technology |

|---|---|

| Mobile App | React Native (Expo) |

| Navigation | Expo Router |

| Database | Supabase (PostgreSQL) |

| Storage | Supabase Storage |

| Language | TypeScript |



\---



\## Getting Started



\### Prerequisites

\- Node.js v18+

\- Expo Go app on your phone



\### Installation



```bash

git clone https://github.com/yourusername/SkillFlip.git

cd SkillFlip

npm install

npx expo start

```



Scan the QR code with Expo Go and you're in.



\### Environment

Create a `supabase.ts` file in the root:

```typescript

import { createClient } from '@supabase/supabase-js';

export const supabase = createClient('YOUR\_SUPABASE\_URL', 'YOUR\_SUPABASE\_KEY');

```



\---



\## Database Schema



\*\*users\*\*

