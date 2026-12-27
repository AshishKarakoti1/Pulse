const validate = (schema, source = "body") => {
  return (req, res, next) => {
    const result = schema.safeParse(req[source]);

    if (!result.success) {
      return res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: result.error.issues.map((issue) => ({
          field: issue.path.join(".") || source,
          message: issue.message,
        })),
      });
    }

    // Express 5 exposes req.query through a getter.
    if (source === "query") res.locals.query = result.data;
    else req.body = result.data;

    next();
  };
};

export default validate;