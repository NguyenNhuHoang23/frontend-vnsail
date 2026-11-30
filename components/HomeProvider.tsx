"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  defaultHomeSettings,
  fetchPublicHome,
  type HomeSettings,
} from "@/lib/home-api";

type HomeContextValue = {
  home: HomeSettings;
  loading: boolean;
};

const HomeContext = createContext<HomeContextValue>({
  home: defaultHomeSettings,
  loading: true,
});

export function HomeProvider({ children }: { children: ReactNode }) {
  const [home, setHome] = useState<HomeSettings>(defaultHomeSettings);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await fetchPublicHome();
        if (!active) return;
        setHome({
          ...defaultHomeSettings,
          ...res.home,
          sections: {
            ...defaultHomeSettings.sections,
            ...(res.home.sections || {}),
          },
          trust_items: res.home.trust_items?.length
            ? res.home.trust_items
            : defaultHomeSettings.trust_items,
          packages: res.home.packages?.length
            ? res.home.packages
            : defaultHomeSettings.packages,
          specialists: res.home.specialists?.length
            ? res.home.specialists
            : defaultHomeSettings.specialists,
          reviews: res.home.reviews?.length
            ? res.home.reviews
            : defaultHomeSettings.reviews,
        });
      } catch {
        if (!active) return;
        setHome(defaultHomeSettings);
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const value = useMemo(() => ({ home, loading }), [home, loading]);

  return <HomeContext.Provider value={value}>{children}</HomeContext.Provider>;
}

export function useHomeSettings() {
  return useContext(HomeContext);
}
