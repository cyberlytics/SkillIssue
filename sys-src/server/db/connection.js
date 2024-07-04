import { MongoClient, ServerApiVersion } from "mongodb";

const uri = process.env.ATLAS_URI || 'mongodb+srv://module_bcn:mongokongoABC@cluster0.fvp2aaj.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0';

const client = new MongoClient(uri, {
    serverApi: {
        version: ServerApiVersion.v1,
        strict: true,
        deprecationErrors: true,
    },
});

async function connectToDatabase() {
try {
    // Connect the client to the server
    await client.connect();
    // Send a ping to confirm a successful connection
    await client.db("admin").command({ ping: 1 });
    console.log(
        "Pinged your deployment. You successfully connected to MongoDB!"
    );
} catch(err) {
    console.error(err);
}}

connectToDatabase();

let db = client.db("SkillIssue");

export default db;

//test comment to try to ignore annoying .idea folder   