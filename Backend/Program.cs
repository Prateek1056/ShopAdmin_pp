
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.IdentityModel.Tokens;
using Microsoft.OpenApi;
using Net_Backend;
using Net_Backend.Configuration;
using Net_Backend.Data;
using Net_Backend.Feature.ApplicationUser.Service;
using Net_Backend.Feature.Products.Services;
using Net_Backend.Middleware.ReqContext;
using Net_Backend.Services.Authentication;
using System.Text;
using Net_Backend.Feature.Auth.Entity;
using Net_Backend.Services.Cloudinary;
using Net_Backend.Feature.Orders.Services;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddCors(options =>
{
    options.AddPolicy("FrontendPolicy", policy =>
    {
        policy
            .WithOrigins("http://localhost:5173")
            .AllowAnyHeader()
            .AllowAnyMethod()
            .AllowCredentials();
    });
});

builder.Services
    .AddControllers()
    .AddApiValidation();
builder.Services.AddEndpointsApiExplorer();

builder.Services.AddSwaggerGen(options =>
{
    options.AddSecurityDefinition("Bearer", new OpenApiSecurityScheme
    {
        Name = "Authorization",
        Type = SecuritySchemeType.Http,
        Scheme = "bearer",
        BearerFormat = "JWT",
        In = ParameterLocation.Header,
        Description = "Enter your JWT access token."
    });

    options.AddSecurityRequirement(document =>
        new OpenApiSecurityRequirement
        {
            [new OpenApiSecuritySchemeReference("Bearer", document)] =
                new List<string>()
        });
});

AppConfig.Init(builder.Configuration);
builder.Services.AddAppConfiguration(builder.Configuration);

builder.Services.Configure<CloudinarySettings>(
    builder.Configuration.GetSection("Cloudinary")
);

builder.Services.AddScoped<JwtTokenService>();
builder.Services.AddScoped<PasswordService>();
builder.Services.AddScoped<UserService>();
builder.Services.AddScoped<ProductServices>();
builder.Services.AddScoped<OrderServices>();
builder.Services.AddScoped<CloudinaryImageService>();

builder.Services
    .AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(options =>
    {
        options.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuer = true,
            ValidateAudience = false,
            ValidateLifetime = true,
            ValidateIssuerSigningKey = true,

            ValidIssuer = AppConfig.Current.Jwt.Issuer,

            IssuerSigningKey = new SymmetricSecurityKey(
                Encoding.UTF8.GetBytes(AppConfig.Current.Jwt.Key)
            ),
            RoleClaimType = System.Security.Claims.ClaimTypes.Role
        };

        options.Events = new JwtBearerEvents
        {
            OnMessageReceived = context =>
            {
                // First, try reading the JWT from the HttpOnly cookie.
                if (context.Request.Cookies.TryGetValue(
                    "accessToken",
                    out var accessToken))
                {
                    context.Token = accessToken;
                }

                // If no cookie exists, JwtBearer can still read
                // the Authorization: Bearer header automatically.
                return Task.CompletedTask;
            }
        };
    });

builder.Services.AddAuthorization();

var app = builder.Build();

// Create required MongoDB indexes for login sessions.
var dbConfig = app.Services.GetRequiredService<DBConfiguration>();

Console.WriteLine("MongoDB Connection String Present: " +
    !string.IsNullOrWhiteSpace(dbConfig.ConnectionString));

Console.WriteLine("MongoDB Database: " + dbConfig.Database);

var loginSessionDB = new LoginSessionDB(dbConfig);

await loginSessionDB.EnsureIndexesAsync();

app.UseDefaultFiles();
app.MapStaticAssets();

if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseHttpsRedirection();

app.UseCors("FrontendPolicy");

app.UseAuthentication();
app.UseMiddleware<RequestContextMiddleware>();
app.UseAuthorization();

app.MapControllers();

app.MapFallbackToFile("/index.html");

app.Run();
