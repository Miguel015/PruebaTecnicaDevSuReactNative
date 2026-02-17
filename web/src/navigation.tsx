import React, { createContext, useContext, useState } from 'react';

type View = { name: 'list' } | { name: 'detail'; id: string } | { name: 'create' } | { name: 'edit'; id: string };

const NavContext = createContext<{ view: View; navigate: (v: View) => void }>({ view: { name: 'list' }, navigate: () => {} });

export const useNav = () => useContext(NavContext);

export const NavProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [view, setView] = useState<View>({ name: 'list' });
  const navigate = (v: View) => setView(v);
  return (<NavContext.Provider value={{ view, navigate }}>{children}</NavContext.Provider>);
};

export type { View };
