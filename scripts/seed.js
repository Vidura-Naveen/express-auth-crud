require('dotenv').config();
const mongoose = require('mongoose');
const Permission = require('../src/models/Permission');
const Role = require('../src/models/Role');
const User = require('../src/models/userModel');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/express_rbac';

async function seed() {
    try {
        await mongoose.connect(MONGO_URI);
        console.log('✅ Connected to DB for seeding');

        // Define permissions
        const permissionNames = [
            'guest_access',
            'view_users',
            'create_user',
            'update_user',
            'delete_user',
            'view_reports',
            'edit_settings',
            'create_product',
            'update_product',
            'delete_product',
            'view_products',
            'manage_roles',
            'view_roles',
            'manage_permissions',
            'view_permissions'
        ];

        // Upsert permissions
        const perms = [];
        for (const name of permissionNames) {
            const p = await Permission.findOneAndUpdate(
                { name },
                { name },
                { upsert: true, new: true, setDefaultsOnInsert: true }
            );
            perms.push(p);
        }

        console.log(`✅ Ensured ${perms.length} permissions`);

        // Super Admin role: all permissions
        const superAdminRole = await Role.findOneAndUpdate(
            { name: 'super_admin' },
            { name: 'super_admin', permissions: perms.map(p => p._id) },
            { upsert: true, new: true }
        );

        // Admin role: fewer permissions
        const adminPerms = perms.filter(p =>
            ['view_users', 'view_products', 'view_reports', 'create_product', 'update_product'].includes(p.name)
        ).map(p => p._id);

        const adminRole = await Role.findOneAndUpdate(
            { name: 'admin' },
            { name: 'admin', permissions: adminPerms },
            { upsert: true, new: true }
        );

        // 🆕 Guest User role: only "guest_access"
        const guestPerm = perms.find(p => p.name === 'guest_access');
        const guestRole = await Role.findOneAndUpdate(
            { name: 'guest_user' },
            { name: 'guest_user', permissions: [guestPerm._id] },
            { upsert: true, new: true }
        );

        console.log('✅ Roles created/updated');

        // Create a default Super Admin user
        const testEmail = 'super@local.test';
        let existing = await User.findOne({ email: testEmail });
        if (!existing) {
            const newUser = new User({
                name: 'Super Admin',
                email: testEmail,
                password: 'Password123!', // will be hashed by pre-save
                role: superAdminRole._id
            });
            await newUser.save();
            console.log('✅ Created super admin user ->', testEmail);
        } else {
            console.log('ℹ️ Super admin user already exists ->', testEmail);
        }

        // 🆕 Optionally create a Guest User
        const guestEmail = 'guest@local.test';
        let guestUser = await User.findOne({ email: guestEmail });
        if (!guestUser) {
            const newGuest = new User({
                name: 'Guest User',
                email: guestEmail,
                password: 'Guest123!',
                role: guestRole._id
            });
            await newGuest.save();
            console.log('✅ Created guest user ->', guestEmail);
        } else {
            console.log('ℹ️ Guest user already exists ->', guestEmail);
        }

        console.log('🎉 Seeding completed successfully');
        process.exit(0);
    } catch (err) {
        console.error('❌ Error during seeding:', err);
        process.exit(1);
    }
}

seed();
