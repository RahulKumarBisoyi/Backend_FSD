# Assignment 2 – RESTful API with Express and MongoDB (CRUD)

## Objective
Develop REST API endpoints to create, read, update, and delete student records in MongoDB.

## Endpoints
| Method | Endpoint | Purpose |
| :--- | :--- | :--- |
| `POST` | `/students` | Add a student |
| `GET` | `/students` | Get all students |
| `GET` | `/students/:id` | Get one student |
| `PUT` | `/students/:id` | Update a student |
| `DELETE` | `/students/:id` | Delete a student |

## Setup & Run
```bash
npm install
node server.js
```
Test with Postman/Thunder Client using JSON body:
```json
{
  "name": "Aarav Sharma",
  "email": "aarav@example.com",
  "rollno": 101
}
```
