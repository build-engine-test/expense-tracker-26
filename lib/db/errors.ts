export class MissingDatabaseUrlError extends Error {
  constructor() {
    super(
      "DATABASE_URL environment variable is not set. " +
        "Please configure DATABASE_URL to point to your Postgres instance " +
        "before starting the application.",
    );
    this.name = "MissingDatabaseUrlError";
    // Maintain proper prototype chain in compiled JS
    Object.setPrototypeOf(this, MissingDatabaseUrlError.prototype);
  }
}
