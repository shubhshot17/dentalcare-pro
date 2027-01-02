import { demoDoctors, type DemoDoctor } from '../../../shared/demo-content.mjs';

export type FeaturedDoctor = DemoDoctor;

/** Demonstration doctor profiles, shared with the backend database seed. */
export const featuredDoctors: FeaturedDoctor[] = demoDoctors;
