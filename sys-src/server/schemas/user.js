// mongoose für die Schemas. Damit wird festgelegt wie die Elemente in der Datenbank aussehen müssen/sollen
import mongoose from 'mongoose';

const userSchema = new mongoose.Schema ({
    alias: { type: String, required: true },
    region: { type: String, required: true },
    ip: { type: String, required: true },
    color: { type: String, required: true}
});

const User = mongoose.model('User', userSchema);

export default User;
