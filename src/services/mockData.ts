import { User, UserRole } from '../types';

// --- MOCK DATA FOR DEMO LOGIN ---
// This mock user is used to bypass Firebase authentication for a quick demo experience.
export const mockUser: User = {
    id: 'mock-user-123',
    name: 'Demo Learner',
    role: UserRole.LEARNER,
    email: 'demo.learner@dlo.academy',
    profilePicture: `https://ui-avatars.com/api/?name=Demo+Learner&background=c59931&color=fff&size=128`,
    bio: 'Eager to learn about the Just Energy Transition!',
    location: 'Johannesburg, South Africa',
};
