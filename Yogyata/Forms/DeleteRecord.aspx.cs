using System;

public partial class Yogyata_DeleteRecord : System.Web.UI.Page
{
    protected void Page_Load(object sender, EventArgs e)
    {
        if (!Page.IsPostBack)
        {
 
        }

    }


    protected void bttnseach_Click(object sender, EventArgs e)
    {
        try
        {
            lblmssg.Visible = true;
           string deletuser = txtSrch.Text.Trim();
            
          if((!string.IsNullOrEmpty(deletuser)))
          {
            var obj = new YogyataUtil();
            int result = Convert.ToInt16(obj.Deleteuser(deletuser));

            if (result == 1)
            {

                lblmssg.Text = "Your Application has been Deleted succesfully";
                Delteuser.Visible = false;
            }
            else 
            {
                lblmssg.Text = "Not found";
            }
          }
        }
        catch (Exception )
        {

        }
    }
    
   
}