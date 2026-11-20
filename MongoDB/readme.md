EXP-7 create a new databse name student and with a collection students

test> use studentDB
switched to db studentDB
studentDB> db.createCollection("Students")
{ ok: 1 }
studentDB> show collections
Students
studentDB> db.Students.insertOne({RollNo:1,Name:"Rahul",Course:"B.Tech",Branch:"CSE",Age:19})
{
  acknowledged: true,
  insertedId: ObjectId('6afff42aee2d7f7d9d2f25a1')
}
studentDB> db.Students.find()
[
  {
    _id: ObjectId('6afff42aee2d7f7d9d2f25a1'),
    RollNo: 1,
    Name: 'Rahul',
    Course: 'B.Tech',
    Branch: 'CSE',
    Age: 19
  }
]

EXP-8
Perform the following on studentDB .students collection insert 5 students records find all students older than 20 update a student's age using $set.Delete one student

test> use studentDB
switched to db studentDB
studentDB> show collections
Students
studentDB> db.Students.insertMany([
| {RollNo:2,Name:"Aman",Age:19,Branch:"IT"},
| {RollNo:3,Name:"Rohit",Age:22,Branch:"CSE"},
| {RollNo:4,Name:"Ankit",Age:20,Branch:"ECE"},
| {RollNo:5,Name:"Priya",Age:23,Branch:"CSE"},
| ])
{
  acknowledged: true,
  insertedIds: {
    '0': ObjectId('6afff651430320a9db5267ed'),
    '1': ObjectId('6afff651430320a9db5267ee'),
    '2': ObjectId('6afff651430320a9db5267ef'),
    '3': ObjectId('6afff651430320a9db5267f0')
  }
}
studentDB> db.students.insertOne({RollNo:6,Name:"Rihan",Age:21,Branch:"CSE"})
{
  acknowledged: true,
  insertedId: ObjectId('6afff678430320a9db5267f1')
}
studentDB> db.students.find({Age:{$gt:20}})
[
  {
    _id: ObjectId('6afff678430320a9db5267f1'),
    RollNo: 6,
    Name: 'Rihan',
    Age: 21,
    Branch: 'CSE'
  }
]
studentDB> db.students.updateOne(
| {Name:"Rahul"},
| {$set:{Age:22}}
| )
{
  acknowledged: true,
  insertedId: null,
  matchedCount: 0,
  modifiedCount: 0,
  upsertedCount: 0
}
studentDB> db.students.deleteOne({Name:"Aman"})
{ acknowledged: true, deletedCount: 0 }
studentDB> db.students.find()
[
  {
    _id: ObjectId('6afff678430320a9db5267f1'),
    RollNo: 6,
    Name: 'Rihan',
    Age: 21,
    Branch: 'CSE'
  }
]