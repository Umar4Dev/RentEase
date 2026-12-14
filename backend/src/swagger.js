import swaggerJsdoc from "swagger-jsdoc";

const options = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "RentEase API",
      version: "1.0.0",
      description: "API documentation for the RentEase Customer, Vendor and Admin portals.",
    },
    servers: [
      {
        url: "http://localhost:5000",
        description: "Local backend",
      },
    ],
    tags: [
      { name: "Health", description: "API status checks" },
      { name: "Auth", description: "Registration, verification, sign-in, and session management" },
      { name: "Admin", description: "Admin portal: user and role management" },
      { name: "Categories", description: "Product category catalog" },
      { name: "Maintenance", description: "Customer requests and Admin/Vendor work" },
      { name: "Products", description: "Inventory and public product browsing" },
      { name: "Rentals", description: "Customer rental lifecycle and Admin updates" },
      { name: "Vendor Applications", description: "Vendor onboarding and Admin review" },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: "http",
          scheme: "bearer",
          bearerFormat: "JWT",
        },
      },
      responses: {
        BadRequest: {
          description: "Invalid request data",
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/ErrorResponse" },
            },
          },
        },
        Unauthorized: {
          description: "Authentication is required or the token is invalid",
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/ErrorResponse" },
            },
          },
        },
        Forbidden: {
          description: "The signed-in user does not have permission",
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/ErrorResponse" },
            },
          },
        },
        NotFound: {
          description: "The requested record was not found",
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/ErrorResponse" },
            },
          },
        },
        Conflict: {
          description: "The request conflicts with the current record state",
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/ErrorResponse" },
            },
          },
        },
      },
      schemas: {
        ErrorResponse: {
          type: "object",
          required: ["success", "message"],
          properties: {
            success: { type: "boolean", example: false },
            message: { type: "string", example: "Request could not be completed" },
            code: { type: "string", example: "EMAIL_NOT_VERIFIED" },
          },
        },
        MessageResponse: {
          type: "object",
          required: ["success", "message"],
          properties: {
            success: { type: "boolean", example: true },
            message: { type: "string" },
          },
        },
        HealthResponse: {
          type: "object",
          required: ["success", "message"],
          properties: {
            success: { type: "boolean", example: true },
            message: { type: "string", example: "RentEase API is running" },
          },
        },
        RegisterInput: {
          type: "object",
          required: ["name", "email", "password"],
          properties: {
            name: { type: "string", maxLength: 100 },
            email: { type: "string", format: "email", maxLength: 254 },
            password: { type: "string", minLength: 6 },
            phone: { type: "string" },
          },
        },
        LoginInput: {
          type: "object",
          required: ["email", "password"],
          properties: {
            email: { type: "string", format: "email" },
            password: { type: "string" },
          },
        },
        EmailInput: {
          type: "object",
          required: ["email"],
          properties: {
            email: { type: "string", format: "email", maxLength: 254 },
          },
        },
        VerificationTokenInput: {
          type: "object",
          required: ["token"],
          properties: {
            token: { type: "string" },
          },
        },
        PasswordResetInput: {
          type: "object",
          required: ["token", "password"],
          properties: {
            token: { type: "string" },
            password: { type: "string", minLength: 6 },
          },
        },
        AuthUser: {
          type: "object",
          properties: {
            id: { type: "string", example: "665f2d94100cc93f11223344" },
            name: { type: "string" },
            email: { type: "string", format: "email" },
            role: { type: "string", enum: ["user", "vendor", "admin"] },
            roles: {
              type: "array",
              items: {
                type: "string",
                enum: ["user", "vendor", "admin"],
              },
            },
            phone: { type: "string" },
            status: { type: "string", enum: ["active", "suspended"] },
            emailVerified: { type: "boolean" },
          },
        },
        AuthResponse: {
          type: "object",
          required: ["success", "token", "user"],
          properties: {
            success: { type: "boolean", example: true },
            token: {
              type: "string",
              nullable: true,
              description: "JWT access token; null until email verification after registration",
            },
            user: { $ref: "#/components/schemas/AuthUser" },
          },
        },
        AuthProfileResponse: {
          type: "object",
          required: ["success", "user"],
          properties: {
            success: { type: "boolean", example: true },
            user: { $ref: "#/components/schemas/AuthUser" },
          },
        },
        CategoryInput: {
          type: "object",
          required: ["name", "type"],
          properties: {
            name: { type: "string", example: "Sofas" },
            type: { type: "string", enum: ["furniture", "appliance"] },
          },
        },
        CategoryUpdateInput: {
          type: "object",
          properties: {
            name: { type: "string" },
            type: { type: "string", enum: ["furniture", "appliance"] },
          },
        },
        Category: {
          allOf: [
            { $ref: "#/components/schemas/CategoryInput" },
            {
              type: "object",
              properties: {
                _id: { type: "string" },
                createdAt: { type: "string", format: "date-time" },
                updatedAt: { type: "string", format: "date-time" },
              },
            },
          ],
        },
        CategorySummary: {
          type: "object",
          properties: {
            _id: { type: "string" },
            name: { type: "string" },
            type: { type: "string", enum: ["furniture", "appliance"] },
          },
        },
        VendorSummary: {
          type: "object",
          properties: {
            _id: { type: "string" },
            name: { type: "string" },
          },
        },
        CategoryListResponse: {
          type: "object",
          properties: {
            success: { type: "boolean", example: true },
            count: { type: "integer" },
            categories: {
              type: "array",
              items: { $ref: "#/components/schemas/Category" },
            },
          },
        },
        CategoryResponse: {
          type: "object",
          properties: {
            success: { type: "boolean", example: true },
            category: { $ref: "#/components/schemas/Category" },
          },
        },
        ProductInput: {
          type: "object",
          required: ["name", "category", "monthlyRent", "securityDeposit", "city"],
          properties: {
            name: { type: "string" },
            description: { type: "string" },
            category: {
              type: "string",
              description: "MongoDB Category ID. The controller does not accept categoryId.",
            },
            images: {
              type: "array",
              items: {
                type: "string",
                description: "Image URL or data URL; uploads are not handled by this API.",
              },
            },
            monthlyRent: { type: "number", minimum: 0 },
            securityDeposit: { type: "number", minimum: 0 },
            tenureOptions: {
              type: "array",
              items: { type: "number" },
              default: [3, 6, 12],
            },
            stock: { type: "number", minimum: 0, default: 0 },
            city: { type: "string" },
            isActive: { type: "boolean", default: true },
            vendor: {
              type: "string",
              description: "Approved Vendor's MongoDB user ID. Required for Admin-created products; ignored for Vendors.",
            },
          },
        },
        ProductUpdateInput: {
          type: "object",
          minProperties: 1,
          properties: {
            name: { type: "string" },
            description: { type: "string" },
            category: { type: "string", description: "MongoDB Category ID; categoryId is not accepted." },
            images: { type: "array", items: { type: "string" } },
            monthlyRent: { type: "number", minimum: 0 },
            securityDeposit: { type: "number", minimum: 0 },
            tenureOptions: { type: "array", items: { type: "number" } },
            stock: { type: "number", minimum: 0 },
            city: { type: "string" },
            isActive: { type: "boolean" },
          },
        },
        ProductAvailabilityInput: {
          type: "object",
          properties: {
            stock: { type: "integer", minimum: 0 },
            isActive: { type: "boolean" },
          },
          anyOf: [{ required: ["stock"] }, { required: ["isActive"] }],
        },
        Product: {
          type: "object",
          properties: {
            _id: { type: "string" },
            name: { type: "string" },
            description: { type: "string" },
            category: {
              oneOf: [
                { type: "string" },
                { $ref: "#/components/schemas/Category" },
                { $ref: "#/components/schemas/CategorySummary" },
              ],
            },
            images: { type: "array", items: { type: "string" } },
            monthlyRent: { type: "number" },
            securityDeposit: { type: "number" },
            tenureOptions: { type: "array", items: { type: "number" } },
            stock: { type: "number" },
            vendor: {
              oneOf: [
                { type: "string" },
                { $ref: "#/components/schemas/VendorSummary" },
              ],
            },
            city: { type: "string" },
            isActive: { type: "boolean" },
            createdAt: { type: "string", format: "date-time" },
            updatedAt: { type: "string", format: "date-time" },
          },
        },
        ProductListResponse: {
          type: "object",
          properties: {
            success: { type: "boolean", example: true },
            count: { type: "integer" },
            total: { type: "integer" },
            page: { type: "integer" },
            limit: { type: "integer" },
            products: {
              type: "array",
              items: { $ref: "#/components/schemas/Product" },
            },
          },
        },
        ProductResponse: {
          type: "object",
          properties: {
            success: { type: "boolean", example: true },
            product: { $ref: "#/components/schemas/Product" },
          },
        },
        VendorApplicationInput: {
          type: "object",
          required: ["businessName", "phone", "city"],
          properties: {
            businessName: { type: "string", maxLength: 120 },
            phone: { type: "string", maxLength: 30 },
            city: { type: "string", maxLength: 80 },
            message: { type: "string", maxLength: 1000 },
          },
        },
        VendorApplicationDecisionInput: {
          type: "object",
          required: ["status"],
          properties: {
            status: { type: "string", enum: ["approved", "rejected"] },
            decisionNote: { type: "string", maxLength: 1000 },
          },
        },
        VendorApplicationUserSummary: {
          type: "object",
          properties: {
            _id: { type: "string" },
            name: { type: "string" },
            email: { type: "string", format: "email" },
            phone: { type: "string" },
          },
        },
        VendorApplicationReviewerSummary: {
          type: "object",
          properties: {
            _id: { type: "string" },
            name: { type: "string" },
            email: { type: "string", format: "email" },
          },
        },
        VendorApplication: {
          type: "object",
          properties: {
            _id: { type: "string" },
            user: {
              oneOf: [
                { type: "string" },
                { $ref: "#/components/schemas/VendorApplicationUserSummary" },
              ],
            },
            businessName: { type: "string" },
            phone: { type: "string" },
            city: { type: "string" },
            message: { type: "string" },
            status: { type: "string", enum: ["pending", "approved", "rejected"] },
            decisionNote: { type: "string" },
            reviewedBy: {
              oneOf: [
                { type: "string" },
                { $ref: "#/components/schemas/VendorApplicationReviewerSummary" },
                { type: "object", nullable: true },
              ],
            },
            reviewedAt: { type: "string", format: "date-time" },
            createdAt: { type: "string", format: "date-time" },
          },
        },
        VendorApplicationResponse: {
          type: "object",
          properties: {
            success: { type: "boolean", example: true },
            application: {
              oneOf: [
                { $ref: "#/components/schemas/VendorApplication" },
                { type: "object", nullable: true },
              ],
            },
          },
        },
        VendorApplicationListResponse: {
          type: "object",
          properties: {
            success: { type: "boolean", example: true },
            count: { type: "integer" },
            applications: {
              type: "array",
              items: { $ref: "#/components/schemas/VendorApplication" },
            },
          },
        },
        RentalItemInput: {
          type: "object",
          required: ["product", "tenureMonths"],
          properties: {
            product: { type: "string", description: "MongoDB Product ID" },
            quantity: { type: "integer", minimum: 1, maximum: 50, default: 1 },
            tenureMonths: { type: "integer", minimum: 1 },
          },
        },
        DeliveryAddress: {
          type: "object",
          required: ["line1", "city"],
          properties: {
            line1: { type: "string" },
            city: { type: "string" },
            state: { type: "string" },
            pincode: { type: "string" },
          },
        },
        RentalInput: {
          type: "object",
          required: ["items", "deliveryDate", "deliveryAddress"],
          properties: {
            items: {
              type: "array",
              minItems: 1,
              items: { $ref: "#/components/schemas/RentalItemInput" },
            },
            deliveryDate: { type: "string", format: "date-time" },
            deliveryAddress: { $ref: "#/components/schemas/DeliveryAddress" },
          },
          description: "Prices and deposits are read from the database, not accepted from the request.",
        },
        RentalExtensionInput: {
          type: "object",
          required: ["months"],
          properties: {
            months: { type: "integer", minimum: 1, maximum: 24 },
          },
        },
        RentalStatusInput: {
          type: "object",
          required: ["status"],
          properties: {
            status: { type: "string", enum: ["active", "returned", "cancelled"] },
            damageCharges: { type: "number", minimum: 0, default: 0 },
            pickupDate: { type: "string", format: "date-time" },
          },
        },
        RentalProductSummary: {
          type: "object",
          properties: {
            _id: { type: "string" },
            name: { type: "string" },
            images: { type: "array", items: { type: "string" } },
            city: { type: "string" },
          },
        },
        RentalUserSummary: {
          type: "object",
          properties: {
            _id: { type: "string" },
            name: { type: "string" },
            email: { type: "string", format: "email" },
            phone: { type: "string" },
          },
        },
        Rental: {
          type: "object",
          properties: {
            _id: { type: "string" },
            user: {
              oneOf: [
                { type: "string" },
                { $ref: "#/components/schemas/RentalUserSummary" },
              ],
            },
            items: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  product: {
                    oneOf: [
                      { type: "string" },
                      { $ref: "#/components/schemas/RentalProductSummary" },
                    ],
                  },
                  quantity: { type: "number" },
                  tenureMonths: { type: "number" },
                  monthlyRent: { type: "number" },
                  securityDeposit: { type: "number" },
                },
              },
            },
            deliveryDate: { type: "string", format: "date-time" },
            deliveryAddress: { $ref: "#/components/schemas/DeliveryAddress" },
            startDate: { type: "string", format: "date-time" },
            endDate: { type: "string", format: "date-time" },
            pickupDate: { type: "string", format: "date-time" },
            status: {
              type: "string",
              enum: ["pending", "active", "returned", "extended", "cancelled"],
            },
            totalMonthlyRent: { type: "number" },
            totalDeposit: { type: "number" },
            damageCharges: { type: "number" },
          },
        },
        RentalResponse: {
          type: "object",
          properties: {
            success: { type: "boolean", example: true },
            rental: { $ref: "#/components/schemas/Rental" },
          },
        },
        RentalListResponse: {
          type: "object",
          properties: {
            success: { type: "boolean", example: true },
            count: { type: "integer" },
            rentals: {
              type: "array",
              items: { $ref: "#/components/schemas/Rental" },
            },
          },
        },
        MaintenanceRequestInput: {
          type: "object",
          required: ["rental", "issue"],
          properties: {
            rental: { type: "string", description: "MongoDB Rental ID" },
            product: {
              type: "string",
              description: "MongoDB Product ID; required when the rental has multiple products.",
            },
            issue: { type: "string", minLength: 1, maxLength: 1000 },
          },
        },
        MaintenanceStatusInput: {
          type: "object",
          required: ["status"],
          properties: {
            status: { type: "string", enum: ["open", "in-progress", "resolved"] },
          },
        },
        MaintenanceUserSummary: {
          type: "object",
          properties: {
            _id: { type: "string" },
            name: { type: "string" },
            phone: { type: "string" },
          },
        },
        MaintenanceRequest: {
          type: "object",
          properties: {
            _id: { type: "string" },
            rental: { type: "string" },
            user: {
              oneOf: [
                { type: "string" },
                { $ref: "#/components/schemas/MaintenanceUserSummary" },
              ],
            },
            product: {
              oneOf: [
                { type: "string" },
                { $ref: "#/components/schemas/VendorSummary" },
              ],
            },
            issue: { type: "string" },
            status: { type: "string", enum: ["open", "in-progress", "resolved"] },
            resolvedAt: { type: "string", format: "date-time" },
            createdAt: { type: "string", format: "date-time" },
          },
        },
        MaintenanceRequestResponse: {
          type: "object",
          properties: {
            success: { type: "boolean", example: true },
            request: { $ref: "#/components/schemas/MaintenanceRequest" },
          },
        },
        MaintenanceRequestListResponse: {
          type: "object",
          properties: {
            success: { type: "boolean", example: true },
            count: { type: "integer" },
            requests: {
              type: "array",
              items: { $ref: "#/components/schemas/MaintenanceRequest" },
            },
          },
        },
        UserStatusInput: {
          type: "object",
          required: ["status"],
          properties: {
            status: { type: "string", enum: ["active", "suspended"] },
          },
        },
        UserRolesInput: {
          type: "object",
          required: ["roles"],
          properties: {
            roles: {
              type: "array",
              minItems: 1,
              example: ["admin"],
              items: { type: "string", enum: ["user", "vendor", "admin"] },
            },
          },
        },
        AdminUser: {
          type: "object",
          properties: {
            id: { type: "string" },
            name: { type: "string" },
            email: { type: "string", format: "email" },
            phone: { type: "string" },
            status: { type: "string", enum: ["active", "suspended"] },
            roles: {
              type: "array",
              items: {
                type: "string",
                enum: ["user", "vendor", "admin"],
              },
            },
            role: { type: "string", enum: ["user", "vendor", "admin"] },
            createdAt: { type: "string", format: "date-time" },
          },
        },
        AdminUserResponse: {
          type: "object",
          properties: {
            success: { type: "boolean", example: true },
            user: { $ref: "#/components/schemas/AdminUser" },
          },
        },
        AdminUserListResponse: {
          type: "object",
          properties: {
            success: { type: "boolean", example: true },
            count: { type: "integer" },
            users: {
              type: "array",
              items: { $ref: "#/components/schemas/AdminUser" },
            },
          },
        },
      },
    },
  },
  apis: ["./src/routes/*.js", "./src/server.js"],
};

export default swaggerJsdoc(options);
