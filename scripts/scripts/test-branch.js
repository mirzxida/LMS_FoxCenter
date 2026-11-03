"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const prisma_1 = require("../lib/prisma");
async function run() {
    console.log("=== Testing branch creation ===");
    const before = await prisma_1.prisma.branch.findMany();
    console.log("Branches before:", before.map(b => b.name));
    const created = await prisma_1.prisma.branch.create({
        data: {
            name: "Тестовый Филиал Сарыарка",
            shortName: "Сарыарка",
            address: "пр. Сарыарка, 10",
            phone: "+7 (7172) 11-22-33"
        }
    });
    console.log("Created branch:", created.id, created.name, created.address, created.phone);
    const after = await prisma_1.prisma.branch.findMany();
    console.log("Branches after:", after.map(b => b.name));
    // Verify finding by id
    const found = await prisma_1.prisma.branch.findUnique({ where: { id: created.id } });
    console.log("Found by ID:", found?.name);
    // Clean up
    prisma_1.prisma.data.branches = prisma_1.prisma.data.branches.filter((b) => b.id !== created.id);
    prisma_1.prisma.saveDatabase();
    console.log("Cleaned up successfully. Remaining:", (await prisma_1.prisma.branch.findMany()).map(b => b.name));
}
run().catch(console.error);
