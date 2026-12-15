import { notFoundHandler } from "./not-found.error";
import { validationHandler } from "./validation.error";
import { wrongRoleHandler } from "./wrong-role.error";
import { forbiddenHandler } from "./forbidden.error";
import { businessRuleHandler } from "./business-rule.error";
import { genericErrorHandel } from "./generic";

export const errorHandlers = [
    notFoundHandler,
    validationHandler,
    wrongRoleHandler,
    forbiddenHandler,
    businessRuleHandler,
    genericErrorHandel
];
