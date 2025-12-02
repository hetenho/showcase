export type PkgChange = {
  description: string;
  apply: (pkg: any) => void;
};

export function applyChanges(pkg: any, changes: PkgChange[]): any {
  const clone = JSON.parse(JSON.stringify(pkg));
  for (const ch of changes) ch.apply(clone);
  return clone;
}


