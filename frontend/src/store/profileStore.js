import { create } from "zustand";
import api from "../utils/api";
import { getFallbackProfile } from "../utils/profile";
import { getCachedHomepageData } from "../utils/homepage";

let profilePromise;

// Saved owner profile (browser cache or built-in snapshot), so the hero and
// footer show real details immediately; the API still refreshes them.
const initialProfile = () => ({
  ...getFallbackProfile(),
  ...(getCachedHomepageData()?.ownerProfile || {}),
});

const useProfileStore = create((set, get) => ({
  profile: initialProfile(),
  hasLoadedProfile: false,

  setProfile: (profile) =>
    set({
      profile: { ...getFallbackProfile(), ...profile },
      hasLoadedProfile: true,
    }),

  loadProfile: async () => {
    if (get().hasLoadedProfile) {
      return get().profile;
    }

    if (!profilePromise) {
      profilePromise = api
        .get("/auth/portfolio-owner")
        .then(({ data }) => {
          const profile = { ...getFallbackProfile(), ...data };
          set({ profile, hasLoadedProfile: true });
          return profile;
        })
        .catch((error) => {
          profilePromise = null;
          throw error;
        });
    }

    return profilePromise;
  },
}));

export default useProfileStore;
