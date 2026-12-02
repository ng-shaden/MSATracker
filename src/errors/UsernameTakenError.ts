export class UsernameTakenError extends Error {
    constructor() {
        super("USERNAME_TAKEN");
        this.name = "UsernameTakenError";
    }
}
