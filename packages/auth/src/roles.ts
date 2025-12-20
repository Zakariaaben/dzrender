import { createAccessControl } from "better-auth/plugins/access";
import { defaultStatements, adminAc, defaultRoles } from "better-auth/plugins/admin/access";

const statement = {
    ...defaultStatements,
} as const;

export const ac = createAccessControl(statement);

export const admin = ac.newRole({
    ...adminAc.statements,
});

export const user = defaultRoles.user;