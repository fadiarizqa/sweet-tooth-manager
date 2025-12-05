const express = require('express');
const cors = require('cors');
const { graphqlHTTP } = require('express-graphql');
const { buildSchema } = require('graphql');
const fs = require('fs'); 

const app = express();
app.use(cors());

const FILE_PATH = './desserts.json';

const loadData = () => {
    if (fs.existsSync(FILE_PATH)) {
        const data = fs.readFileSync(FILE_PATH);
        return JSON.parse(data);
    }
    return [
        { id: '1', name: 'Chocolate Lava Cake', price: 25000, stock: 10 },
        { id: '2', name: 'Matcha Tiramisu', price: 30000, stock: 5 }
    ];
};

const saveData = (data) => {
    fs.writeFileSync(FILE_PATH, JSON.stringify(data, null, 2));
};

let desserts = loadData();

const schema = buildSchema(`
    type Dessert {
        id: ID
        name: String
        price: Int
        stock: Int
    }

    input DessertInput {
        name: String
        price: Int
        stock: Int
    }

    type Query {
        getDesserts: [Dessert]
    }

    type Mutation {
        createDessert(input: DessertInput): Dessert
        updateDessert(id: ID!, input: DessertInput): Dessert
        deleteDessert(id: ID!): String
    }
`);

const root = {
    getDesserts: () => {
        desserts = loadData(); 
        return desserts;
    },

    createDessert: ({ input }) => {
        const newDessert = {
            id: String(Date.now()),
            name: input.name,
            price: input.price,
            stock: input.stock
        };
        desserts.push(newDessert);
        saveData(desserts); 
        return newDessert;
    },

    updateDessert: ({ id, input }) => {
        const index = desserts.findIndex(d => d.id === id);
        if (index !== -1) {
            desserts[index] = { ...desserts[index], ...input };
            saveData(desserts); 
            return desserts[index];
        }
    },

    deleteDessert: ({ id }) => {
        desserts = desserts.filter(d => d.id !== id);
        saveData(desserts); 
        return id;
    }
};

app.use('/graphql', graphqlHTTP({
    schema: schema,
    rootValue: root,
    graphiql: true,
}));

app.listen(4003, () => {
    console.log('Server Dessert (Auto-Save) jalan di http://localhost:4003/graphql');
});