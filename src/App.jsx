import { useEffect, useState } from "react"
import { NewTodoForm } from "./NewTodoForm"
import "./styles.css"
import { TodoList } from "./TodoList"
import { supabase } from "./supabase"

export default function App() {
  const [todos, setTodos] = useState(() => {
    const localValue = localStorage.getItem("ITEMS")
    if (localValue == null) return []
    return JSON.parse(localValue)
  })

  useEffect(() => {
    async function loadTodos() {
      const { data, error } = await supabase.from("todos").select("*")

      if (error) {
        console.error("Supabase load error:", error)
        return
      }

      if (data) {
        setTodos(data)
      }
    }

    loadTodos()
  }, [])

  useEffect(() => {
    localStorage.setItem("ITEMS", JSON.stringify(todos))
  }, [todos])

  async function addTodo(title) {
    const newTodo = { title, completed: false }

    const { data, error } = await supabase
      .from("todos")
      .insert([newTodo])
      .select()

    if (error) {
      console.error("Supabase insert error:", error)
      return
    }

    if (data) {
      setTodos(currentTodos => {
        return [...currentTodos, ...data]
      })
    }
  }

  async function toggleTodo(id, completed) {
    setTodos(currentTodos => {
      return currentTodos.map(todo => {
        if (todo.id === id) {
          return { ...todo, completed }
        }
        return todo
      })
    })

    const { error } = await supabase
      .from("todos")
      .update({ completed })
      .eq("id", id)

    if (error) {
      console.error("Supabase update error:", error)
    }
  }

  async function deleteTodo(id) {
    const { error } = await supabase
      .from("todos")
      .delete()
      .eq("id", id)

    if (error) {
      console.error("Supabase delete error:", error)
      return
    }

    setTodos(currentTodos => {
      return currentTodos.filter(todo => todo.id !== id)
    })
  }

  return (
    <>
      <NewTodoForm onSubmit={addTodo} />
      <h1 className="header">Todo List</h1>
      <TodoList todos={todos} toggleTodo={toggleTodo} deleteTodo={deleteTodo} />
    </>
  )
}