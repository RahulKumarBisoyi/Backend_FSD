# Assignment 3 – Basic GraphQL API using Express

## Objective
Create a GraphQL API with Express (`express@4`, `graphql@15`, `express-graphql@0.12`) supporting queries and the `addStudent` mutation.

## Setup & Run
```bash
npm install
node server.js
```
Open http://localhost:4000/graphql and run:
```graphql
{ hello }

{ students { id name course } }

{ student(id: "1") { name course } }

mutation {
  addStudent(name: "Riya", course: "ECE") {
    id
    name
    course
  }
}
```
