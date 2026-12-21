import swaggerJsdoc from "swagger-jsdoc";

const options: swaggerJsdoc.Options = {
  definition: {
    openapi: "3.0.3",
    info: {
      title: "HireFlow API",
      version: "1.0.0",
      description:
        "REST API for the HireFlow recruitment platform.",
    },
    servers: [
      {
        url: "/api",
        description: "HireFlow API server",
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: "http",
          scheme: "bearer",
          bearerFormat: "JWT",
        },
      },
      schemas: {
        JobInput: {
            type: "object",
            properties: {
            title: {
                type: "string",
                example: "Backend Developer",
            },
            description: {
                type: "string",
                example: "Looking for an experienced Node.js developer.",
            },
            company: {
                type: "string",
                example: "HireFlow",
            },
            location: {
                type: "string",
                example: "Gurugram",
            },
            employmentType: {
                type: "string",
                enum: ["full-time", "part-time", "internship", "contract"],
                example: "full-time",
            },
            salary: {
                type: "string",
                example: "10-15 LPA",
            },
            skills: {
                type: "array",
                items: {
                type: "string",
                },
                example: ["Node.js", "Express", "MongoDB"],
            },
            },
        },
        CreateJob: {
            allOf: [
            {
                $ref: "#/components/schemas/JobInput",
            },
            {
                type: "object",
                required: [
                "title",
                "description",
                "company",
                "location",
                "employmentType",
                ],
            },
            ],
        },
        UpdateJob: {
            allOf: [
            {
                $ref: "#/components/schemas/JobInput",
            },
            {
                type: "object",
                properties: {
                status: {
                    type: "string",
                    enum: ["open", "closed"],
                },
                },
            },
            ],
        },
      },
    },
  },
  apis: ["./src/routes/*.ts", "./dist/routes/*.js"],
};

const swaggerSpec = swaggerJsdoc(options);

export default swaggerSpec;